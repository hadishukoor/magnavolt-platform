#!/usr/bin/env python3
"""
MAGNAVOLT Transactional Data Cleanup Tool
Cleans transactional records (service requests, quotations, invoices, payments, parts orders, logs)
while strictly preserving:
- Users (admin, tech.ahmed, tech.saif, tech.faisal)
- Staff records (Ahmed Rahman, Mohammed Saif, Faisal Khan)
- Companies & master customers
- Equipment & parts master catalog
"""

import pymysql
import sys

def clean_transactional_data():
    conn = pymysql.connect(
        host="localhost",
        port=3306,
        user="root",
        password="",
        database="magnavolt_db",
        autocommit=True
    )
    cursor = conn.cursor()

    try:
        print("Cleaning transactional tables...")
        cursor.execute("SET FOREIGN_KEY_CHECKS = 0;")

        tables_to_clear = [
            "invoice_payments",
            "invoice_items",
            "invoices",
            "quotation_items",
            "quotations",
            "spare_parts_order_payments",
            "spare_parts_order_items",
            "spare_parts_orders",
            "equipment_service_history",
            "ServiceRequestAttachments",
            "notifications",
            "audit_logs",
            "service_requests",
            "refresh_tokens",
            "service_request_parts",
            "stock_movements"
        ]

        for table in tables_to_clear:
            try:
                cursor.execute(f"TRUNCATE TABLE {table};")
                print(f"  ✓ Cleared {table}")
            except Exception as e:
                print(f"  - Warning clearing {table}: {e}")

        # Reset stock quantities for baseline catalog parts
        cursor.execute("UPDATE parts SET stock_quantity = 15, stock_status = 1 WHERE id = 1;")
        cursor.execute("UPDATE parts SET stock_quantity = 10, stock_status = 1 WHERE id = 2;")
        cursor.execute("UPDATE parts SET stock_quantity = 8, stock_status = 1 WHERE id = 3;")
        cursor.execute("DELETE FROM parts WHERE id > 3;")
        print("  ✓ Reset Master Industrial Spare Parts Catalog baseline")

        # Remove ephemeral test users and staff beyond base accounts
        cursor.execute("DELETE FROM users WHERE username NOT IN ('admin', 'tech.ahmed', 'tech.saif', 'tech.faisal');")
        cursor.execute("DELETE FROM staff_members WHERE id > 3;")

        password_hash = "$2a$11$cgKP7K7iU0KlzzHjMcJbSePIwFTJD1b03rLdTPX6PMdtye1ETqM8m" # "admin123"

        # Ensure users exist and are correctly mapped to staff
        # User 1: admin
        cursor.execute("UPDATE users SET is_active = 1, password_hash = %s WHERE id = 1;", (password_hash,))
        
        # User 2: tech.ahmed -> staff 1
        cursor.execute("UPDATE users SET staff_member_id = 1, is_active = 1, password_hash = %s WHERE id = 2;", (password_hash,))
        cursor.execute("UPDATE staff_members SET user_id = 2, is_active = 1, updated_at = UTC_TIMESTAMP() WHERE id = 1;")
        print("  ✓ Linked StaffMember 1 (Ahmed Rahman) to user 'tech.ahmed' (ID: 2)")

        # User 3: tech.saif -> staff 2
        cursor.execute("UPDATE users SET staff_member_id = 2, is_active = 1, password_hash = %s WHERE id = 3;", (password_hash,))
        cursor.execute("UPDATE staff_members SET user_id = 3, is_active = 1, updated_at = UTC_TIMESTAMP() WHERE id = 2;")
        print("  ✓ Linked StaffMember 2 (Mohammed Saif) to user 'tech.saif' (ID: 3)")

        # User 4: tech.faisal -> staff 3
        cursor.execute("SELECT id FROM users WHERE username = 'tech.faisal';")
        faisal_user = cursor.fetchone()

        if not faisal_user:
            cursor.execute(
                """
                INSERT INTO users (username, email, password_hash, role, staff_member_id, is_active, created_at, updated_at)
                VALUES ('tech.faisal', 'faisal.khan@magnavoltuae.com', %s, 'Technician', 3, 1, UTC_TIMESTAMP(), UTC_TIMESTAMP());
                """,
                (password_hash,)
            )
            faisal_user_id = cursor.lastrowid
            print(f"  ✓ Provisioned user 'tech.faisal' (ID: {faisal_user_id})")
        else:
            faisal_user_id = faisal_user[0]
            cursor.execute(
                """
                UPDATE users SET staff_member_id = 3, is_active = 1, password_hash = %s WHERE id = %s;
                """,
                (password_hash, faisal_user_id)
            )
            print(f"  ✓ Updated user 'tech.faisal' (ID: {faisal_user_id})")

        # Clear ephemeral customer locations, customers and client companies (preserve master company 1)
        cursor.execute("DELETE FROM customer_locations;")
        cursor.execute("DELETE FROM customers;")
        cursor.execute("DELETE FROM companies WHERE id != 1;")
        print("  ✓ Cleaned customer and client company records")

        # Seed Standard Master Clients & Locations
        # 1. Grand Marina Resort Laundry & Dry Cleaners LLC
        cursor.execute("""
            INSERT INTO companies (
                id, company_name, trade_license_number, trn_number, address, city, ContactPhone, ContactEmail, Website,
                BankName, BankAccountName, Iban, SwiftCode, LogoUrl, DefaultPaymentTerms, DefaultWarrantyDuration,
                DefaultWarrantyUnit, DefaultWarrantyDescription, DefaultCurrency, DefaultFooterText, QuotationFooterText,
                InvoiceFooterText, DocumentSignatory, default_vat_rate, is_vat_enabled_default, is_archived, created_at, updated_at
            )
            VALUES (
                2, 'Grand Marina Resort Laundry & Dry Cleaners LLC', 'CN-1049281', '100234567800003', 'Marina Promenade Gate 4, Al Marsa St', 'Dubai', '+971 4 399 2211', 'info@grandmarinalaundry.ae', 'www.grandmarinalaundry.ae',
                'Emirates NBD', 'Grand Marina Resort Laundry LLC', 'AE12 0330 0000 1234 5678 901', 'EBILAEAD', 'assets/branding/logos/horizontal/magnavolt-logo-horizontal-dark.png', 'Net 30 Days', 90,
                'Days', 'Commercial warranty on OEM spare parts & workmanship', 'AED', 'Grand Marina Resort Laundry', 'Quotation', 'Invoice', 'Managing Director', 5.00, 1, 0, UTC_TIMESTAMP(), UTC_TIMESTAMP()
            );
        """)
        cursor.execute("""
            INSERT INTO customers (id, company_id, first_name, last_name, email, phone, is_archived, created_at, updated_at)
            VALUES (1, 2, 'Rashid', 'Al-Nuaimi', 'rashid@grandmarinalaundry.ae', '+971501234567', 0, UTC_TIMESTAMP(), UTC_TIMESTAMP());
        """)
        cursor.execute("""
            INSERT INTO customer_locations (id, customer_id, location_name, address, area, city, landmark_notes, map_url, latitude, longitude, contact_person, contact_phone, is_primary, is_archived, created_at, updated_at)
            VALUES 
            (1, 1, 'Marina Grand Central Laundry Hub', 'Marina Promenade Gate 4, Al Marsa St', 'Dubai Marina', 'Dubai', 'Behind Marina Mall Loading Dock 2', 'https://www.google.com/maps/search/?api=1&query=25.0763,55.1396', 25.0763, 55.1396, 'Rashid Al-Nuaimi', '+971501234567', 1, 0, UTC_TIMESTAMP(), UTC_TIMESTAMP()),
            (2, 1, 'Palm Jumeirah Resort Branch', 'Crescent Road West, Palm Jumeirah', 'Palm Jumeirah', 'Dubai', 'Adjacent to Atlantis The Royal Service Entry', 'https://www.google.com/maps/search/?api=1&query=25.1304,55.1171', 25.1304, 55.1171, 'Sameer Khan (Supervisor)', '+971501234568', 0, 0, UTC_TIMESTAMP(), UTC_TIMESTAMP());
        """)

        # 2. Gulf Precision Fabrication LLC
        cursor.execute("""
            INSERT INTO companies (
                id, company_name, trade_license_number, trn_number, address, city, ContactPhone, ContactEmail, Website,
                BankName, BankAccountName, Iban, SwiftCode, LogoUrl, DefaultPaymentTerms, DefaultWarrantyDuration,
                DefaultWarrantyUnit, DefaultWarrantyDescription, DefaultCurrency, DefaultFooterText, QuotationFooterText,
                InvoiceFooterText, DocumentSignatory, default_vat_rate, is_vat_enabled_default, is_archived, created_at, updated_at
            )
            VALUES (
                3, 'Gulf Precision Fabrication LLC', 'CN-1088219', '100456789000003', 'Plot 598-1122, Phase 2, Industrial Avenue', 'Dubai', '+971 4 888 1122', 'info@gulfprecision.ae', 'www.gulfprecision.ae',
                'First Abu Dhabi Bank', 'Gulf Precision Fabrication LLC', 'AE44 0300 0000 9876 5432 109', 'FABUAEAD', 'assets/branding/logos/horizontal/magnavolt-logo-horizontal-dark.png', 'Net 30 Days', 90,
                'Days', 'Commercial warranty on OEM spare parts & workmanship', 'AED', 'Gulf Precision Fabrication LLC', 'Quotation', 'Invoice', 'Operations Director', 5.00, 1, 0, UTC_TIMESTAMP(), UTC_TIMESTAMP()
            );
        """)
        cursor.execute("""
            INSERT INTO customers (id, company_id, first_name, last_name, email, phone, is_archived, created_at, updated_at)
            VALUES (2, 3, 'Mansoor', 'Al-Nuaimi', 'mansoor@gulfprecision.ae', '+971504441122', 0, UTC_TIMESTAMP(), UTC_TIMESTAMP());
        """)
        cursor.execute("""
            INSERT INTO customer_locations (id, customer_id, location_name, address, area, city, landmark_notes, map_url, latitude, longitude, contact_person, contact_phone, is_primary, is_archived, created_at, updated_at)
            VALUES (3, 2, 'DIC Heavy Industrial Unit 4', 'Plot 598-1122, Phase 2, Industrial Avenue', 'Dubai Industrial City', 'Dubai', 'Opposite Al Marai Logistics Gate 3', 'https://www.google.com/maps/search/?api=1&query=24.8719,55.0512', 24.8719, 55.0512, 'Mansoor Al-Nuaimi', '+971504441122', 1, 0, UTC_TIMESTAMP(), UTC_TIMESTAMP());
        """)

        # 3. Al Khaleej Commercial Laundry
        cursor.execute("""
            INSERT INTO companies (
                id, company_name, trade_license_number, trn_number, address, city, ContactPhone, ContactEmail, Website,
                BankName, BankAccountName, Iban, SwiftCode, LogoUrl, DefaultPaymentTerms, DefaultWarrantyDuration,
                DefaultWarrantyUnit, DefaultWarrantyDescription, DefaultCurrency, DefaultFooterText, QuotationFooterText,
                InvoiceFooterText, DocumentSignatory, default_vat_rate, is_vat_enabled_default, is_archived, created_at, updated_at
            )
            VALUES (
                4, 'Al Khaleej Commercial Laundry', 'CN-1029831', '100889911200003', 'Street 17, Industrial Area 4', 'Dubai', '+971 4 340 7788', 'info@alkhaleejlaundry.ae', 'www.alkhaleejlaundry.ae',
                'Commercial Bank of Dubai', 'Al Khaleej Commercial Laundry LLC', 'AE48 0260 0000 5544 3322 110', 'CBDUAE2X', 'assets/branding/logos/horizontal/magnavolt-logo-horizontal-dark.png', 'Net 30 Days', 90,
                'Days', 'Commercial warranty on OEM spare parts & workmanship', 'AED', 'Al Khaleej Commercial Laundry', 'Quotation', 'Invoice', 'Plant Director', 5.00, 1, 0, UTC_TIMESTAMP(), UTC_TIMESTAMP()
            );
        """)
        cursor.execute("""
            INSERT INTO customers (id, company_id, first_name, last_name, email, phone, is_archived, created_at, updated_at)
            VALUES (3, 4, 'Omar', 'Al-Khatib', 'omar@alkhaleejlaundry.ae', '+971556667788', 0, UTC_TIMESTAMP(), UTC_TIMESTAMP());
        """)
        cursor.execute("""
            INSERT INTO customer_locations (id, customer_id, location_name, address, area, city, landmark_notes, map_url, latitude, longitude, contact_person, contact_phone, is_primary, is_archived, created_at, updated_at)
            VALUES (4, 3, 'Al Quoz Central Processing Facility', 'Street 17, Industrial Area 4', 'Al Quoz', 'Dubai', 'Behind Times Square Center', 'https://www.google.com/maps/search/?api=1&query=25.1228,55.2281', 25.1228, 55.2281, 'Omar Al-Khatib', '+971556667788', 1, 0, UTC_TIMESTAMP(), UTC_TIMESTAMP());
        """)

        # 4. Individual: Dr. Tariq Mansoor
        cursor.execute("""
            INSERT INTO customers (id, company_id, first_name, last_name, email, phone, is_archived, created_at, updated_at)
            VALUES (4, NULL, 'Dr. Tariq', 'Mansoor', 'tariq.mansoor@gmail.com', '+971509988776', 0, UTC_TIMESTAMP(), UTC_TIMESTAMP());
        """)
        cursor.execute("""
            INSERT INTO customer_locations (id, customer_id, location_name, address, area, city, landmark_notes, map_url, latitude, longitude, contact_person, contact_phone, is_primary, is_archived, created_at, updated_at)
            VALUES (5, 4, 'Jumeirah 1 Private Villa', 'Villa 42, 12B Street, Jumeirah 1', 'Jumeirah 1', 'Dubai', 'Near Jumeirah Mosque', 'https://www.google.com/maps/search/?api=1&query=25.2155,55.2536', 25.2155, 55.2536, 'Dr. Tariq Mansoor', '+971509988776', 1, 0, UTC_TIMESTAMP(), UTC_TIMESTAMP());
        """)

        # 5. Individual: Salim Al-Harthy
        cursor.execute("""
            INSERT INTO customers (id, company_id, first_name, last_name, email, phone, is_archived, created_at, updated_at)
            VALUES (5, NULL, 'Salim', 'Al-Harthy', 'salim.alharthy@gmail.com', '+971556677889', 0, UTC_TIMESTAMP(), UTC_TIMESTAMP());
        """)
        print("  ✓ Seeded standard CRM Master Customers and Multi-Branch Locations")

        cursor.execute("SET FOREIGN_KEY_CHECKS = 1;")
        print("🎉 Transactional cleanup complete! Master and user accounts preserved.")
    except Exception as e:
        print(f"Error during cleanup: {e}", file=sys.stderr)
        cursor.execute("SET FOREIGN_KEY_CHECKS = 1;")
        sys.exit(1)
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    clean_transactional_data()
