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
            "service_request_parts"
        ]

        for table in tables_to_clear:
            try:
                cursor.execute(f"TRUNCATE TABLE {table};")
                print(f"  ✓ Cleared {table}")
            except Exception as e:
                print(f"  - Warning clearing {table}: {e}")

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
                VALUES ('tech.faisal', 'faisal.khan@magnavolt.ae', %s, 'Technician', 3, 1, UTC_TIMESTAMP(), UTC_TIMESTAMP());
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

        # Update staff_members record for Faisal
        cursor.execute(
            """
            UPDATE staff_members SET user_id = %s, is_active = 1, updated_at = UTC_TIMESTAMP() WHERE id = 3;
            """,
            (faisal_user_id,)
        )
        print("  ✓ Linked StaffMember 3 (Faisal Khan) to user 'tech.faisal'")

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
