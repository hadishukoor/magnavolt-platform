#!/usr/bin/env python3
"""
MAGNAVOLT LLC-SPC UAE — Controlled 12-Scenario Service Workflow Test Seeder
==========================================================================
Purges transactional service development test records in MySQL and seeds 12 clean,
canonical, internally consistent scenarios:

 1. Scenario 1:  New Unassigned Request (SR-2026-0001) → PendingReview, 0 quotes, 0 invoices
 2. Scenario 2:  Assigned Technician Request (SR-2026-0002) → InspectionRequired, 0 quotes, 0 invoices
 3. Scenario 3:  Diagnosis in Progress (SR-2026-0003) → InProgress, 0 quotes, 0 invoices
 4. Scenario 4:  Technician-Created Quotation (SR-2026-0004 → QT-2026-0001 [Draft]) → 1 quote, 0 invoices
 5. Scenario 5:  Quotation Family with Revisions (SR-2026-0005 → QT-2026-0002 [Revised] → R1 [Revised] → R2 [Draft])
 6. Scenario 6:  Approved Quotation / Repair in Progress (SR-2026-0006 → QT-2026-0003 [Approved]) → 1 approved quote, 0 invoices
 7. Scenario 7:  Admin Override Quotation (SR-2026-0007 → QT-2026-0004 [Approved]) → Unassigned SR, 1 admin quote, 0 invoices
 8. Scenario 8:  Completed Job Awaiting Invoice (SR-2026-0008 → QT-2026-0005 [Approved]) → Completed, 0 invoices
 9. Scenario 9:  Technician-Created Invoice Paid in Full (SR-2026-0009 → QT-2026-0006 → INV-2026-0001) → Paid, Cash, Balance: 0
10. Scenario 10: Technician-Created Invoice Unpaid / Terms (SR-2026-0010 → QT-2026-0007 → INV-2026-0002) → Issued, Net 30 Days, Balance: Full
11. Scenario 11: Admin-Created Invoice via Admin Override (SR-2026-0011 → QT-2026-0008 → INV-2026-0003) → Paid, Bank Transfer
12. Scenario 12: Standalone Commercial Proposal (CQ-2026-0017) → Independent CQ document, no SR
"""

import sys
import datetime
import pymysql

DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "",
    "database": "magnavolt_db",
    "cursorclass": pymysql.cursors.DictCursor,
    "autocommit": False
}

def main():
    print("=" * 80)
    print("MAGNAVOLT — CANONICAL 12-SCENARIO SERVICE WORKFLOW SEEDER & CLEANUP")
    print("=" * 80)

    conn = pymysql.connect(**DB_CONFIG)
    try:
        with conn.cursor() as cur:
            cur.execute("SET FOREIGN_KEY_CHECKS = 0;")

            print("\n1. Cleaning transactional service data...")
            cur.execute("DELETE FROM equipment_service_history;")
            cur.execute("DELETE FROM ServiceRequestAttachments;")
            cur.execute("DELETE FROM service_request_parts;")
            cur.execute("DELETE FROM invoice_payments;")
            cur.execute("DELETE FROM invoice_items;")
            cur.execute("DELETE FROM invoices;")
            
            cur.execute("""
                DELETE qi FROM quotation_items qi
                JOIN quotations q ON qi.quotation_id = q.id
                WHERE q.quotation_type = 'Service' OR q.service_request_id IS NOT NULL;
            """)
            cur.execute("DELETE FROM quotations WHERE quotation_type = 'Service' OR service_request_id IS NOT NULL;")
            cur.execute("DELETE FROM service_requests;")

            cur.execute("ALTER TABLE service_requests AUTO_INCREMENT = 1;")
            cur.execute("ALTER TABLE service_request_parts AUTO_INCREMENT = 1;")
            cur.execute("ALTER TABLE quotations AUTO_INCREMENT = 1;")
            cur.execute("ALTER TABLE quotation_items AUTO_INCREMENT = 1;")
            cur.execute("ALTER TABLE invoices AUTO_INCREMENT = 1;")
            cur.execute("ALTER TABLE invoice_items AUTO_INCREMENT = 1;")
            cur.execute("ALTER TABLE invoice_payments AUTO_INCREMENT = 1;")

            cur.execute("SET FOREIGN_KEY_CHECKS = 1;")
            print("✓ Transactional service records purged successfully.")

            cur.execute("""
                UPDATE companies 
                SET DocumentSignatory = 'Owner',
                    OwnerName = 'Mohammed Al-Amri',
                    OwnerDesignation = 'Managing Director / Owner',
                    ManagerName = 'Mohammed Al-Amri',
                    ManagerDesignation = 'Operations Director / General Manager'
                WHERE id = 1;
            """)

            now = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)

            # -------------------------------------------------------------
            # SCENARIO 12: Standalone Commercial Proposal CQ-2026-0017
            # -------------------------------------------------------------
            cur.execute("DELETE FROM quotation_items WHERE quotation_id IN (SELECT id FROM quotations WHERE quotation_number = 'CQ-2026-0017');")
            cur.execute("DELETE FROM quotations WHERE quotation_number = 'CQ-2026-0017';")
            print("\n12. Seeding Scenario 12: Standalone Commercial Quotation CQ-2026-0017...")
            cur.execute("""
                INSERT INTO quotations (
                    quotation_number, quotation_type, status, currency_code, subtotal, discount_amount,
                    taxable_subtotal, is_vat_applied, vat_rate, vat_amount, grand_total,
                    ValidUntil, PaymentTerms, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, SignatoryName, SignatoryDesignation,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, customer_id, project_name,
                    created_at, updated_at
                ) VALUES (
                    'CQ-2026-0017', 'Commercial', 'Draft', 'AED', 10000.00, 0.00,
                    10000.00, 0, 0.00, 0.00, 10000.00,
                    %s, '', 0, '', '',
                    'Commercial proposal for high-capacity laundry drying & steam system overhaul.', NULL,
                    1, 'admin', 'Mohammed Al-Amri', 'Managing Director',
                    'AL SARAB LAUNDRY', 'AL SARAB LAUNDRY LLC', '+971501234567', 1, 'Commercial Laundry Overhaul Project',
                    %s, %s
                )
            """, (now + datetime.timedelta(days=30), now, now))
            cq_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotation_items (quotation_id, item_name, item_description, quantity, unit_price, total_price, unit, discount_amount, sort_order)
                VALUES
                (%s, 'Industrial Steam Boiler Maintenance Kit', 'OEM replacement kit for 500kW commercial steam generator', 2, 3500.00, 7000.00, 'SET', 0.00, 0),
                (%s, 'High-Temp Rotary Steam Union 1.5 inch', 'Brass rotary steam joint for rotary cylinder ironer', 2, 1500.00, 3000.00, 'PCS', 0.00, 1)
            """, (cq_id, cq_id))
            print(f"✓ Standalone Commercial Quotation CQ-2026-0017 seeded (ID: {cq_id}).")

            # -------------------------------------------------------------
            # SCENARIO 1: Unassigned Request (SR-2026-0001)
            # -------------------------------------------------------------
            print("\n1. Seeding Scenario 1: New Unassigned Request (SR-2026-0001)...")
            cur.execute("""
                INSERT INTO service_requests (
                    reference_code, customer_id, business_name, contact_person, customer_phone,
                    location_name, location_area, service_address, equipment_type, equipment_model,
                    problem_description, priority, status, service_type, creation_source,
                    created_by_user_id, created_at, updated_at
                ) VALUES (
                    'SR-2026-0001', 1, 'Grand Hyatt Dubai Laundry Operations', 'Maintenance Supervisor', '+97143171234',
                    'Main Plant Room', 'Oud Metha', 'Riyadh Street, Grand Hyatt Complex, Dubai, UAE', 'Rotary Ironer', 'Electrolux IC44832',
                    'Emergency steam leak near primary roller intake valve. System experiencing rapid pressure drop.',
                    4, 'PendingReview', 'Standard', 'CustomerPortal',
                    1, %s, %s
                )
            """, (now - datetime.timedelta(hours=2), now - datetime.timedelta(hours=2)))
            sr1_id = cur.lastrowid
            print(f"✓ SR-2026-0001 seeded (ID: {sr1_id}) — Unassigned / Awaiting Technician (0 quotes, 0 invoices).")

            # -------------------------------------------------------------
            # SCENARIO 2: Technician Assigned Request (SR-2026-0002)
            # -------------------------------------------------------------
            print("\n2. Seeding Scenario 2: Assigned Inspection Required (SR-2026-0002)...")
            cur.execute("""
                INSERT INTO service_requests (
                    reference_code, customer_id, business_name, contact_person, customer_phone,
                    location_name, location_area, service_address, equipment_type, equipment_model,
                    problem_description, priority, status, service_type, creation_source, assigned_staff_member_id,
                    created_by_user_id, created_at, updated_at
                ) VALUES (
                    'SR-2026-0002', 2, 'Al Barsha Central Laundry', 'Chef Steward Operations', '+97148899123',
                    'Central Wash Hall', 'Al Barsha 1', 'Street 23B, Al Barsha Industrial, Dubai, UAE', 'Tunnel Washer', 'Girbau TBS-50',
                    'Compartment 3 water inlet solenoid valve stuck open. Water overflowing into extraction press.',
                    3, 'InspectionRequired', 'Standard', 'Phone', 1,
                    1, %s, %s
                )
            """, (now - datetime.timedelta(hours=6), now - datetime.timedelta(hours=1)))
            sr2_id = cur.lastrowid
            print(f"✓ SR-2026-0002 seeded (ID: {sr2_id}) — Assigned to Ahmed Rahman / InspectionRequired (0 quotes, 0 invoices).")

            # -------------------------------------------------------------
            # SCENARIO 3: Diagnostics / In Progress (SR-2026-0003)
            # -------------------------------------------------------------
            print("\n3. Seeding Scenario 3: Work In Progress / Diagnostics (SR-2026-0003)...")
            cur.execute("""
                INSERT INTO service_requests (
                    reference_code, customer_id, business_name, contact_person, customer_phone,
                    location_name, location_area, service_address, equipment_type, equipment_model,
                    problem_description, diagnostic_findings, recommended_scope, estimated_labor_hours,
                    diagnosed_at, priority, status, service_type, creation_source, assigned_staff_member_id,
                    created_by_user_id, created_at, updated_at
                ) VALUES (
                    'SR-2026-0003', 3, 'Jumeirah Beach Hotel Laundry', 'Mr. Farooq Qureshi', '+97143480000',
                    'Basement Level 2 Processing Room', 'Umm Suqeim 3', 'Jumeirah Beach Road, Umm Suqeim, Dubai, UAE', 'Commercial Hydro-Extractor', 'Lavatec LP571',
                    'Severe vibration and abnormal bearing squeal during high-speed 800 RPM extraction cycle.',
                    'Drive drum main shaft spherical roller bearings severely pitted due to water seal breakdown. Inverter frequency drive thermal overload tripping.',
                    'Replace main drum spherical roller bearings, dual-lip viton shaft seals, and recalibrate drive inverter.', 6.5,
                    %s, 3, 'InProgress', 'Standard', 'AdminPortal', 1,
                    1, %s, %s
                )
            """, (now - datetime.timedelta(hours=3), now - datetime.timedelta(days=1), now))
            sr3_id = cur.lastrowid
            print(f"✓ SR-2026-0003 seeded (ID: {sr3_id}) — Assigned to Ahmed Rahman / InProgress with Diagnosis (0 quotes, 0 invoices).")

            # -------------------------------------------------------------
            # SCENARIO 4: One Active Technician-Created Quotation (SR-2026-0004 → QT-2026-0001)
            # -------------------------------------------------------------
            print("\n4. Seeding Scenario 4: One Active Technician-Created Quotation (SR-2026-0004 → QT-2026-0001)...")
            cur.execute("""
                INSERT INTO service_requests (
                    reference_code, customer_id, business_name, contact_person, customer_phone,
                    location_name, location_area, service_address, equipment_type, equipment_model,
                    problem_description, diagnostic_findings, recommended_scope, estimated_labor_hours,
                    diagnosed_at, priority, status, service_type, creation_source, assigned_staff_member_id,
                    created_by_user_id, created_at, updated_at
                ) VALUES (
                    'SR-2026-0004', 1, 'Grand Hyatt Dubai Laundry Operations', 'Head Engineer', '+97143171234',
                    'Boiler Room #2', 'Oud Metha', 'Riyadh Street, Grand Hyatt Complex, Dubai, UAE', 'Steam Boiler', 'Babcock Wanson VAP500',
                    'Primary feed water pump seal failure and burner flame sensor failure.',
                    'Multi-stage feed pump mechanical seal worn out causing water leakage. Optical UV flame scanner covered with soot deposits and degraded.',
                    'Install new silicon carbide mechanical pump seal, replace UV flame scanner sensor, test flame ignition sequence.', 4.0,
                    %s, 3, 'Quoted', 'Standard', 'TechnicianPortal', 1,
                    2, %s, %s
                )
            """, (now - datetime.timedelta(days=2), now - datetime.timedelta(days=3), now))
            sr4_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotations (
                    quotation_number, quotation_type, service_request_id, status, currency_code,
                    subtotal, discount_amount, taxable_subtotal, is_vat_applied, vat_rate, vat_amount, grand_total,
                    ValidUntil, PaymentTerms, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, SignatoryName, SignatoryDesignation,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, DiagnosticFindingsSnapshot, RecommendedScopeSnapshot,
                    PreparedByStaffId, created_at, updated_at
                ) VALUES (
                    'QT-2026-0001', 'Service', %s, 'Draft', 'AED',
                    1850.00, 0.00, 1850.00, 1, 5.00, 92.50, 1942.50,
                    %s, '', 0, '', '',
                    'Steam boiler feed pump seal overhaul and optical flame scanner replacement.', NULL,
                    2, 'Ahmed Rahman', 'Mohammed Al-Amri', 'Managing Director',
                    'Head Engineer', 'Grand Hyatt Dubai Laundry Operations', '+97143171234', 'Riyadh Street, Grand Hyatt Complex, Dubai, UAE',
                    'Steam Boiler Babcock Wanson VAP500', 'Ahmed Rahman',
                    'Feed pump mechanical seal worn out. UV flame scanner sensor degraded.', 'Install silicon carbide seal and replace UV flame sensor.',
                    1, %s, %s
                )
            """, (sr4_id, now + datetime.timedelta(days=30), now - datetime.timedelta(days=1), now))
            q1_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotation_items (quotation_id, item_name, item_description, quantity, unit_price, total_price, unit, discount_amount, sort_order)
                VALUES
                (%s, 'Silicon Carbide Mechanical Seal 28mm', 'OEM high-temperature boiler feed water pump mechanical seal', 1, 750.00, 750.00, 'PCS', 0.00, 0),
                (%s, 'UV Optical Flame Detector Sensor', 'Babcock burner UV flame scanner probe assembly', 1, 650.00, 650.00, 'PCS', 0.00, 1),
                (%s, 'Field Diagnostic & Installation Labor', 'Complete overhaul, pump alignment, combustion test, and commissioning', 1, 450.00, 450.00, 'HRS', 0.00, 2)
            """, (q1_id, q1_id, q1_id))
            print(f"✓ SR-2026-0004 → QT-2026-0001 seeded (ID: {q1_id}) — 1 Active Technician Quotation (0 invoices).")

            # -------------------------------------------------------------
            # SCENARIO 5: One Quotation Family with Revisions (SR-2026-0005 → QT-2026-0002 Lineage)
            # -------------------------------------------------------------
            print("\n5. Seeding Scenario 5: One Quotation With Revisions (SR-2026-0005 → QT-2026-0002 [Superseded] → R1 [Superseded] → R2 [Active])...")
            cur.execute("""
                INSERT INTO service_requests (
                    reference_code, customer_id, business_name, contact_person, customer_phone,
                    location_name, location_area, service_address, equipment_type, equipment_model,
                    problem_description, diagnostic_findings, recommended_scope, estimated_labor_hours,
                    diagnosed_at, priority, status, service_type, creation_source, assigned_staff_member_id,
                    created_by_user_id, created_at, updated_at
                ) VALUES (
                    'SR-2026-0005', 2, 'Al Barsha Central Laundry', 'Plant Manager', '+97148899123',
                    'Dry Cleaning Section', 'Al Barsha 1', 'Street 23B, Al Barsha Industrial, Dubai, UAE', 'Dry Cleaning Machine', 'Bowe P540',
                    'Solvent distillation chamber failing to reach operating temperature and solvent recovery vapor leaking.',
                    'Distillation heating element circuit open. Main condenser door silicone sealing gasket brittle and torn.',
                    'Replace 9kW incoloy solvent immersion heating elements and install viton condenser door seal kit.', 5.0,
                    %s, 3, 'Quoted', 'Standard', 'TechnicianPortal', 1,
                    2, %s, %s
                )
            """, (now - datetime.timedelta(days=4), now - datetime.timedelta(days=5), now))
            sr5_id = cur.lastrowid

            # Rev 0 (Original - Superseded)
            cur.execute("""
                INSERT INTO quotations (
                    quotation_number, quotation_type, service_request_id, status, currency_code,
                    subtotal, discount_amount, taxable_subtotal, is_vat_applied, vat_rate, vat_amount, grand_total,
                    ValidUntil, PaymentTerms, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, SignatoryName, SignatoryDesignation,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, DiagnosticFindingsSnapshot, RecommendedScopeSnapshot,
                    PreparedByStaffId, created_at, updated_at
                ) VALUES (
                    'QT-2026-0002', 'Service', %s, 'Revised', 'AED',
                    2200.00, 0.00, 2200.00, 1, 5.00, 110.00, 2310.00,
                    %s, '', 0, '', '',
                    'Initial scope: Heating element replacement only.', 'Superseded by Revision 1 upon client request.',
                    2, 'Ahmed Rahman', 'Mohammed Al-Amri', 'Managing Director',
                    'Plant Manager', 'Al Barsha Central Laundry', '+97148899123', 'Street 23B, Al Barsha Industrial, Dubai, UAE',
                    'Dry Cleaning Machine Bowe P540', 'Ahmed Rahman',
                    'Distillation heating element open circuit.', 'Replace heating elements.',
                    1, %s, %s
                )
            """, (sr5_id, now + datetime.timedelta(days=30), now - datetime.timedelta(days=4), now - datetime.timedelta(days=3)))
            q2_base_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotation_items (quotation_id, item_name, item_description, quantity, unit_price, total_price, unit, discount_amount, sort_order)
                VALUES
                (%s, '9kW Immersion Heater Element', 'OEM incoloy solvent distillation immersion heating element', 1, 1600.00, 1600.00, 'PCS', 0.00, 0),
                (%s, 'Field Technical Labor', 'Heater removal and electrical calibration', 1, 600.00, 600.00, 'HRS', 0.00, 1)
            """, (q2_base_id, q2_base_id))

            # Rev 1 (Superseded)
            cur.execute("""
                INSERT INTO quotations (
                    quotation_number, quotation_type, service_request_id, parent_quotation_id, status, currency_code,
                    subtotal, discount_amount, taxable_subtotal, is_vat_applied, vat_rate, vat_amount, grand_total,
                    ValidUntil, PaymentTerms, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, SignatoryName, SignatoryDesignation,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, DiagnosticFindingsSnapshot, RecommendedScopeSnapshot,
                    PreparedByStaffId, created_at, updated_at
                ) VALUES (
                    'QT-2026-0002-R1', 'Service', %s, %s, 'Revised', 'AED',
                    2750.00, 0.00, 2750.00, 1, 5.00, 137.50, 2887.50,
                    %s, '', 0, '', '',
                    'Revised scope: Added condenser viton gasket kit.', 'Superseded by Revision 2 following addition of level sensor.',
                    2, 'Ahmed Rahman', 'Mohammed Al-Amri', 'Managing Director',
                    'Plant Manager', 'Al Barsha Central Laundry', '+97148899123', 'Street 23B, Al Barsha Industrial, Dubai, UAE',
                    'Dry Cleaning Machine Bowe P540', 'Ahmed Rahman',
                    'Heating element open and condenser gasket leaking.', 'Replace heater element and condenser viton gasket kit.',
                    1, %s, %s
                )
            """, (sr5_id, q2_base_id, now + datetime.timedelta(days=30), now - datetime.timedelta(days=3), now - datetime.timedelta(days=2)))
            q2_r1_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotation_items (quotation_id, item_name, item_description, quantity, unit_price, total_price, unit, discount_amount, sort_order)
                VALUES
                (%s, '9kW Immersion Heater Element', 'OEM incoloy solvent distillation immersion heating element', 1, 1600.00, 1600.00, 'PCS', 0.00, 0),
                (%s, 'Chamber Door Viton Gasket Set', 'High-temp viton chamber door gasket set', 1, 550.00, 550.00, 'SET', 0.00, 1),
                (%s, 'Field Overhaul Labor', 'Overhaul, gasket seating, and calibration', 1, 600.00, 600.00, 'HRS', 0.00, 2)
            """, (q2_r1_id, q2_r1_id, q2_r1_id))

            # Rev 2 (Active Draft)
            cur.execute("""
                INSERT INTO quotations (
                    quotation_number, quotation_type, service_request_id, parent_quotation_id, status, currency_code,
                    subtotal, discount_amount, taxable_subtotal, is_vat_applied, vat_rate, vat_amount, grand_total,
                    ValidUntil, PaymentTerms, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, SignatoryName, SignatoryDesignation,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, DiagnosticFindingsSnapshot, RecommendedScopeSnapshot,
                    PreparedByStaffId, created_at, updated_at
                ) VALUES (
                    'QT-2026-0002-R2', 'Service', %s, %s, 'Draft', 'AED',
                    3200.00, 0.00, 3200.00, 1, 5.00, 160.00, 3360.00,
                    %s, '', 0, '', '',
                    'Final revision: 9kW heater element + Viton gasket set + Level sensor probe.', 'Active quotation family revision awaiting customer PO.',
                    2, 'Ahmed Rahman', 'Mohammed Al-Amri', 'Managing Director',
                    'Plant Manager', 'Al Barsha Central Laundry', '+97148899123', 'Street 23B, Al Barsha Industrial, Dubai, UAE',
                    'Dry Cleaning Machine Bowe P540', 'Ahmed Rahman',
                    'Heating element open, condenser gasket leaking, level sensor probe shorted.', 'Replace heating element, viton gasket set, and level sensor.',
                    1, %s, %s
                )
            """, (sr5_id, q2_r1_id, now + datetime.timedelta(days=30), now - datetime.timedelta(days=1), now))
            q2_r2_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotation_items (quotation_id, item_name, item_description, quantity, unit_price, total_price, unit, discount_amount, sort_order)
                VALUES
                (%s, '9kW Immersion Heater Element', 'OEM incoloy solvent distillation immersion heating element', 1, 1600.00, 1600.00, 'PCS', 0.00, 0),
                (%s, 'Chamber Door Viton Gasket Set', 'High-temp viton chamber door gasket set', 1, 550.00, 550.00, 'SET', 0.00, 1),
                (%s, 'Optical Solvent Level Sensor Probe', 'Stainless steel optical level sensor probe', 1, 450.00, 450.00, 'PCS', 0.00, 2),
                (%s, 'Complete Overhaul & Calibration Labor', 'Complete overhaul, gasket seating, calibration, and solvent cycle run', 1, 600.00, 600.00, 'HRS', 0.00, 3)
            """, (q2_r2_id, q2_r2_id, q2_r2_id, q2_r2_id))
            print(f"✓ SR-2026-0005 → QT-2026-0002 Family seeded (IDs: {q2_base_id}, {q2_r1_id}, {q2_r2_id} [Active R2]) — 1 Lineage with 2 Superseded Revisions (0 invoices).")

            # -------------------------------------------------------------
            # SCENARIO 6: Customer Approved Quotation / Repair in Progress (SR-2026-0006 → QT-2026-0003)
            # -------------------------------------------------------------
            print("\n6. Seeding Scenario 6: Approved Quotation / Repair In Progress (SR-2026-0006 → QT-2026-0003 [Approved])...")
            cur.execute("""
                INSERT INTO service_requests (
                    reference_code, customer_id, business_name, contact_person, customer_phone,
                    location_name, location_area, service_address, equipment_type, equipment_model,
                    problem_description, diagnostic_findings, recommended_scope, estimated_labor_hours,
                    diagnosed_at, priority, status, service_type, creation_source, assigned_staff_member_id,
                    created_by_user_id, created_at, updated_at
                ) VALUES (
                    'SR-2026-0006', 1, 'Grand Hyatt Dubai Laundry Operations', 'Head Engineer', '+97143171234',
                    'Main Plant Room', 'Oud Metha', 'Riyadh Street, Grand Hyatt Complex, Dubai, UAE', 'Rotary Ironer', 'Electrolux IC44832',
                    'Flatwork ironer PT100 temperature probe failed and main drive belt slipping.',
                    'Temperature sensor open circuit causing thermal cutoff alarm. Drive belt stretched beyond tensioner limit.',
                    'Replace PT100 sensor probe, install OEM drive belt, tension and calibrate roller speed.', 3.0,
                    %s, 3, 'InProgress', 'Standard', 'TechnicianPortal', 1,
                    2, %s, %s
                )
            """, (now - datetime.timedelta(days=2), now - datetime.timedelta(days=3), now))
            sr6_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotations (
                    quotation_number, quotation_type, service_request_id, status, currency_code,
                    subtotal, discount_amount, taxable_subtotal, is_vat_applied, vat_rate, vat_amount, grand_total,
                    ValidUntil, PaymentTerms, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, SignatoryName, SignatoryDesignation,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, DiagnosticFindingsSnapshot, RecommendedScopeSnapshot,
                    PreparedByStaffId, created_at, updated_at
                ) VALUES (
                    'QT-2026-0003', 'Service', %s, 'Approved', 'AED',
                    1180.00, 0.00, 1180.00, 1, 5.00, 59.00, 1239.00,
                    %s, '', 0, '', '',
                    'Flatwork ironer PT100 probe replacement and drive belt maintenance.', 'Customer PO approved via email.',
                    2, 'Ahmed Rahman', 'Mohammed Al-Amri', 'Managing Director',
                    'Engineering Department', 'Grand Hyatt Dubai Laundry Operations', '+97143171234', 'Riyadh Street, Grand Hyatt Complex, Dubai, UAE',
                    'Flatwork Ironer Electrolux IC44832', 'Ahmed Rahman',
                    'Temperature sensor open circuit and belt slipping.', 'Replace PT100 probe and install OEM drive belt.',
                    1, %s, %s
                )
            """, (sr6_id, now + datetime.timedelta(days=30), now - datetime.timedelta(days=2), now))
            q3_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotation_items (quotation_id, item_name, item_description, quantity, unit_price, total_price, unit, discount_amount, sort_order)
                VALUES
                (%s, 'OEM Heat Resistant Drive Belt', 'OEM multi-rib ironer drive belt', 1, 450.00, 450.00, 'PCS', 0.00, 0),
                (%s, 'Digital PT100 Temperature Probe', 'Stainless steel PT100 temperature sensor', 1, 380.00, 380.00, 'PCS', 0.00, 1),
                (%s, 'Calibration & Labor Charge', 'Sensor calibration, belt installation, and safety test', 1, 350.00, 350.00, 'HRS', 0.00, 2)
            """, (q3_id, q3_id, q3_id))
            print(f"✓ SR-2026-0006 → QT-2026-0003 seeded (ID: {q3_id}) — Approved Quotation / Repair In Progress (0 invoices).")

            # -------------------------------------------------------------
            # SCENARIO 7: Admin Override Quotation (SR-2026-0007 → QT-2026-0004)
            # -------------------------------------------------------------
            print("\n7. Seeding Scenario 7: Admin Override Quotation (SR-2026-0007 → QT-2026-0004)...")
            cur.execute("""
                INSERT INTO service_requests (
                    reference_code, customer_id, business_name, contact_person, customer_phone,
                    location_name, location_area, service_address, equipment_type, equipment_model,
                    problem_description, diagnostic_findings, recommended_scope, estimated_labor_hours,
                    diagnosed_at, priority, status, service_type, creation_source,
                    created_by_user_id, created_at, updated_at
                ) VALUES (
                    'SR-2026-0007', 4, 'Dubai Creek Laundry Hub', 'Dr. Tariq Mansoor', '+971509988776',
                    'Main Processing Facility', 'Dubai Creek Harbor', 'Retail Unit 8, Promenade East, Dubai, UAE', 'Commercial Dryer', 'Huebsch HT055',
                    'Dryer airflow sensor alarm tripping and gas burner failing to ignite.',
                    'Burner spark electrode degraded and exhaust blower blower fan clogged with heavy lint buildup.',
                    'Replace ignition electrode, clean exhaust blower runner, and verify safety interlocks.', 3.0,
                    %s, 3, 'Quoted', 'Standard', 'AdminPortal',
                    1, %s, %s
                )
            """, (now - datetime.timedelta(days=3), now - datetime.timedelta(days=4), now))
            sr7_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotations (
                    quotation_number, quotation_type, service_request_id, status, currency_code,
                    subtotal, discount_amount, taxable_subtotal, is_vat_applied, vat_rate, vat_amount, grand_total,
                    ValidUntil, PaymentTerms, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, SignatoryName, SignatoryDesignation,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, DiagnosticFindingsSnapshot, RecommendedScopeSnapshot,
                    PreparedByStaffId, created_at, updated_at
                ) VALUES (
                    'QT-2026-0004', 'Service', %s, 'Approved', 'AED',
                    1950.00, 0.00, 1950.00, 1, 5.00, 97.50, 2047.50,
                    %s, '', 0, '', '',
                    'Dryer burner electrode replacement and complete exhaust fan maintenance.', 'Admin override quotation issued for corporate client.',
                    1, 'admin', 'Mohammed Al-Amri', 'Managing Director',
                    'Dr. Tariq Mansoor', 'Dubai Creek Laundry Hub', '+971509988776', 'Retail Unit 8, Promenade East, Dubai, UAE',
                    'Commercial Dryer Huebsch HT055', 'Unassigned',
                    'Burner spark electrode degraded and exhaust blower fan clogged.', 'Replace ignition electrode and clean blower.',
                    NULL, %s, %s
                )
            """, (sr7_id, now + datetime.timedelta(days=30), now - datetime.timedelta(days=2), now))
            q4_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotation_items (quotation_id, item_name, item_description, quantity, unit_price, total_price, unit, discount_amount, sort_order)
                VALUES
                (%s, 'Huebsch Gas Ignition Electrode Kit', 'OEM dual spark and flame sensor ignition kit', 1, 650.00, 650.00, 'KIT', 0.00, 0),
                (%s, 'Centrifugal Exhaust Blower Assembly', 'High-temperature aluminum exhaust blower runner', 1, 800.00, 800.00, 'PCS', 0.00, 1),
                (%s, 'Combustion Calibration & Field Labor', 'Gas pressure calibration, burner overhaul, and airflow safety validation', 1, 500.00, 500.00, 'HRS', 0.00, 2)
            """, (q4_id, q4_id, q4_id))
            print(f"✓ SR-2026-0007 → QT-2026-0004 seeded (ID: {q4_id}) — Admin Override on Unassigned SR (0 invoices).")

            # -------------------------------------------------------------
            # SCENARIO 8: Completed Job Awaiting Final Invoice (SR-2026-0008 → QT-2026-0005)
            # -------------------------------------------------------------
            print("\n8. Seeding Scenario 8: Completed Job Awaiting Invoice (SR-2026-0008 → QT-2026-0005)...")
            cur.execute("""
                INSERT INTO service_requests (
                    reference_code, customer_id, business_name, contact_person, customer_phone,
                    location_name, location_area, service_address, equipment_type, equipment_model,
                    problem_description, diagnostic_findings, recommended_scope, estimated_labor_hours,
                    diagnosed_at, closed_at, priority, status, service_type, creation_source, assigned_staff_member_id,
                    created_by_user_id, created_at, updated_at
                ) VALUES (
                    'SR-2026-0008', 3, 'Jumeirah Beach Hotel Laundry', 'Engineering Chief', '+97143480000',
                    'Main Hall Laundry', 'Umm Suqeim 3', 'Jumeirah Beach Road, Umm Suqeim, Dubai, UAE', 'Commercial Washer', 'Milnor 36026',
                    'Main door pneumatic air cylinder seal leaking during high-pressure wash cycle.',
                    'Pneumatic cylinder internal lip seal blown out due to moisture in pneumatic supply.',
                    'Install new pneumatic seal overhaul kit, replace pneumatic inline water separator, test cylinder stroke.', 2.5,
                    %s, %s, 2, 'Completed', 'Standard', 'TechnicianPortal', 1,
                    2, %s, %s
                )
            """, (now - datetime.timedelta(days=2), now - datetime.timedelta(hours=2), now - datetime.timedelta(days=3), now))
            sr8_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotations (
                    quotation_number, quotation_type, service_request_id, status, currency_code,
                    subtotal, discount_amount, taxable_subtotal, is_vat_applied, vat_rate, vat_amount, grand_total,
                    ValidUntil, PaymentTerms, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, SignatoryName, SignatoryDesignation,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, DiagnosticFindingsSnapshot, RecommendedScopeSnapshot,
                    PreparedByStaffId, created_at, updated_at
                ) VALUES (
                    'QT-2026-0005', 'Service', %s, 'Approved', 'AED',
                    950.00, 0.00, 950.00, 1, 5.00, 47.50, 997.50,
                    %s, '', 0, '', '',
                    'Pneumatic door cylinder overhaul and water separator installation.', 'Field repair completed.',
                    2, 'Ahmed Rahman', 'Mohammed Al-Amri', 'Managing Director',
                    'Engineering Chief', 'Jumeirah Beach Hotel Laundry', '+97143480000', 'Jumeirah Beach Road, Umm Suqeim, Dubai, UAE',
                    'Commercial Washer Milnor 36026', 'Ahmed Rahman',
                    'Pneumatic cylinder seal blown.', 'Install seal kit and inline water separator.',
                    1, %s, %s
                )
            """, (sr8_id, now + datetime.timedelta(days=30), now - datetime.timedelta(days=1), now))
            q5_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotation_items (quotation_id, item_name, item_description, quantity, unit_price, total_price, unit, discount_amount, sort_order)
                VALUES
                (%s, 'Milnor Pneumatic Door Cylinder Seal Kit', 'OEM viton pneumatic seal rebuild kit', 1, 450.00, 450.00, 'KIT', 0.00, 0),
                (%s, 'Pneumatic Inline Air Filter Water Trap', 'Brass 1/4 inch automatic drain air filter', 1, 200.00, 200.00, 'PCS', 0.00, 1),
                (%s, 'Overhaul & Seal Installation Labor', 'Pneumatic overhaul, cylinder rebuild, and pressure cycle test', 1, 300.00, 300.00, 'HRS', 0.00, 2)
            """, (q5_id, q5_id, q5_id))
            print(f"✓ SR-2026-0008 → QT-2026-0005 seeded (ID: {q5_id}) — Completed Job Awaiting Invoice (0 invoices).")

            # -------------------------------------------------------------
            # SCENARIO 9: Technician-Created Final Invoice Paid in Full (SR-2026-0009 → QT-2026-0006 → INV-2026-0001)
            # -------------------------------------------------------------
            print("\n9. Seeding Scenario 9: Tech Final Invoice Paid in Full (SR-2026-0009 → QT-2026-0006 → INV-2026-0001)...")
            cur.execute("""
                INSERT INTO service_requests (
                    reference_code, customer_id, business_name, contact_person, customer_phone,
                    location_name, location_area, service_address, equipment_type, equipment_model,
                    problem_description, diagnostic_findings, recommended_scope, estimated_labor_hours,
                    diagnosed_at, closed_at, priority, status, service_type, creation_source, assigned_staff_member_id,
                    created_by_user_id, created_at, updated_at
                ) VALUES (
                    'SR-2026-0009', 1, 'Grand Hyatt Dubai Laundry Operations', 'Maintenance Supervisor', '+97143171234',
                    'Main Plant Room', 'Oud Metha', 'Riyadh Street, Grand Hyatt Complex, Dubai, UAE', 'Rotary Ironer', 'Electrolux IC44832',
                    'Flatwork ironer PT100 temperature probe failed and main drive belt slipping.',
                    'Temperature sensor open circuit causing thermal cutoff alarm. Drive belt stretched beyond tensioner limit.',
                    'Replace PT100 sensor probe, install OEM drive belt, tension and calibrate roller speed.', 3.0,
                    %s, %s, 3, 'Completed', 'Standard', 'TechnicianPortal', 1,
                    2, %s, %s
                )
            """, (now - datetime.timedelta(days=3), now - datetime.timedelta(days=1), now - datetime.timedelta(days=4), now))
            sr9_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotations (
                    quotation_number, quotation_type, service_request_id, status, currency_code,
                    subtotal, discount_amount, taxable_subtotal, is_vat_applied, vat_rate, vat_amount, grand_total,
                    ValidUntil, PaymentTerms, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, SignatoryName, SignatoryDesignation,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, DiagnosticFindingsSnapshot, RecommendedScopeSnapshot,
                    PreparedByStaffId, created_at, updated_at
                ) VALUES (
                    'QT-2026-0006', 'Service', %s, 'Invoiced', 'AED',
                    1180.00, 0.00, 1180.00, 1, 5.00, 59.00, 1239.00,
                    %s, '', 0, '', '',
                    'Flatwork ironer PT100 probe replacement and drive belt maintenance.', 'Final invoice issued upon full settlement.',
                    2, 'Ahmed Rahman', 'Mohammed Al-Amri', 'Managing Director',
                    'Maintenance Supervisor', 'Grand Hyatt Dubai Laundry Operations', '+97143171234', 'Riyadh Street, Grand Hyatt Complex, Dubai, UAE',
                    'Flatwork Ironer Electrolux IC44832', 'Ahmed Rahman',
                    'Temperature sensor open and belt slipping.', 'Replace PT100 probe and install OEM drive belt.',
                    1, %s, %s
                )
            """, (sr9_id, now + datetime.timedelta(days=30), now - datetime.timedelta(days=2), now))
            q6_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotation_items (quotation_id, item_name, item_description, quantity, unit_price, total_price, unit, discount_amount, sort_order)
                VALUES
                (%s, 'OEM Heat Resistant Drive Belt', 'OEM multi-rib ironer drive belt', 1, 450.00, 450.00, 'PCS', 0.00, 0),
                (%s, 'Digital PT100 Temperature Probe', 'Stainless steel PT100 temperature sensor', 1, 380.00, 380.00, 'PCS', 0.00, 1),
                (%s, 'Calibration & Labor Charge', 'Sensor calibration, belt installation, and safety test', 1, 350.00, 350.00, 'HRS', 0.00, 2)
            """, (q6_id, q6_id, q6_id))

            cur.execute("""
                INSERT INTO invoices (
                    invoice_number, quotation_id, service_request_id, invoice_type, status,
                    payment_terms, currency_code, subtotal, discount_amount, taxable_subtotal,
                    is_vat_applied, vat_rate, vat_amount, grand_total, amount_paid, balance_due,
                    issued_at, DueDate, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, IssuedByUserId, IssuedByName,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, PreparedByStaffId,
                    HasBankOverride, created_at
                ) VALUES (
                    'INV-2026-0001', %s, %s, 'Standard', 'Paid',
                    '', 'AED', 1180.00, 0.00, 1180.00,
                    1, 5.00, 59.00, 1239.00, 1239.00, 0.00,
                    %s, %s, 0, '', '',
                    'Flatwork ironer PT100 probe replacement and drive belt maintenance.', 'Field service completed and verified on site.',
                    2, 'Ahmed Rahman', 2, 'Ahmed Rahman',
                    'Maintenance Supervisor', 'Grand Hyatt Dubai Laundry Operations', '+97143171234', 'Riyadh Street, Grand Hyatt Complex, Dubai, UAE',
                    'Flatwork Ironer Electrolux IC44832', 'Ahmed Rahman', 1,
                    0, %s
                )
            """, (q6_id, sr9_id, now - datetime.timedelta(days=1), now + datetime.timedelta(days=30), now - datetime.timedelta(days=1)))
            inv1_id = cur.lastrowid

            cur.execute("""
                INSERT INTO invoice_items (invoice_id, item_description, quantity, unit_price, total_price)
                VALUES
                (%s, 'OEM Heat Resistant Drive Belt', 1, 450.00, 450.00),
                (%s, 'Digital PT100 Temperature Probe', 1, 380.00, 380.00),
                (%s, 'Labor: Calibration & Labor Charge', 1, 350.00, 350.00)
            """, (inv1_id, inv1_id, inv1_id))

            cur.execute("""
                INSERT INTO invoice_payments (invoice_id, amount, payment_date, payment_method, payment_reference, notes, created_at)
                VALUES (%s, 1239.00, %s, 'Cash', 'CASH-REC-0091', 'Collected field settlement in full via Cash.', %s)
            """, (inv1_id, now - datetime.timedelta(days=1), now))
            print(f"✓ SR-2026-0009 → QT-2026-0006 → INV-2026-0001 seeded (ID: {inv1_id}) — Tech Invoice Paid in Full via Cash.")

            # -------------------------------------------------------------
            # SCENARIO 10: Technician-Created Invoice Unpaid / Terms (SR-2026-0010 → QT-2026-0007 → INV-2026-0002)
            # -------------------------------------------------------------
            print("\n10. Seeding Scenario 10: Tech Invoice Unpaid on Terms (SR-2026-0010 → QT-2026-0007 → INV-2026-0002)...")
            cur.execute("""
                INSERT INTO service_requests (
                    reference_code, customer_id, business_name, contact_person, customer_phone,
                    location_name, location_area, service_address, equipment_type, equipment_model,
                    problem_description, diagnostic_findings, recommended_scope, estimated_labor_hours,
                    diagnosed_at, closed_at, priority, status, service_type, creation_source, assigned_staff_member_id,
                    created_by_user_id, created_at, updated_at
                ) VALUES (
                    'SR-2026-0010', 2, 'Al Barsha Central Laundry', 'Operations Lead', '+97148899123',
                    'Washing Hall #1', 'Al Barsha 1', 'Street 23B, Al Barsha Industrial, Dubai, UAE', 'Commercial Washer Extractor', 'Primus RX180',
                    'Drain valve actuator motor seized preventing water draining between rinse cycles.',
                    'Drain valve motorized actuator internal plastic gear stripped. Motor drawing high stall current.',
                    'Install new motorized drain valve assembly, test drain cycle timing and water level pressure switch.', 2.0,
                    %s, %s, 2, 'Completed', 'Standard', 'TechnicianPortal', 1,
                    2, %s, %s
                )
            """, (now - datetime.timedelta(days=2), now - datetime.timedelta(hours=6), now - datetime.timedelta(days=3), now))
            sr10_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotations (
                    quotation_number, quotation_type, service_request_id, status, currency_code,
                    subtotal, discount_amount, taxable_subtotal, is_vat_applied, vat_rate, vat_amount, grand_total,
                    ValidUntil, PaymentTerms, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, SignatoryName, SignatoryDesignation,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, DiagnosticFindingsSnapshot, RecommendedScopeSnapshot,
                    PreparedByStaffId, created_at, updated_at
                ) VALUES (
                    'QT-2026-0007', 'Service', %s, 'Invoiced', 'AED',
                    850.00, 0.00, 850.00, 1, 5.00, 42.50, 892.50,
                    %s, 'Net 30 Days', 0, '', '',
                    'Drain valve actuator motor replacement and drain cycle verification.', 'Invoiced on Net 30 corporate terms.',
                    2, 'Ahmed Rahman', 'Mohammed Al-Amri', 'Managing Director',
                    'Operations Lead', 'Al Barsha Central Laundry', '+97148899123', 'Street 23B, Al Barsha Industrial, Dubai, UAE',
                    'Commercial Washer Extractor Primus RX180', 'Ahmed Rahman',
                    'Drain valve motor gear stripped.', 'Install motorized drain valve assembly.',
                    1, %s, %s
                )
            """, (sr10_id, now + datetime.timedelta(days=30), now - datetime.timedelta(days=1), now))
            q7_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotation_items (quotation_id, item_name, item_description, quantity, unit_price, total_price, unit, discount_amount, sort_order)
                VALUES
                (%s, 'Motorized Drain Valve Assembly 3 inch', 'OEM 230V motorized drain valve', 1, 600.00, 600.00, 'PCS', 0.00, 0),
                (%s, 'Installation & Commissioning Labor', 'Valve replacement, seal seating, and cycle run', 1, 250.00, 250.00, 'HRS', 0.00, 1)
            """, (q7_id, q7_id))

            cur.execute("""
                INSERT INTO invoices (
                    invoice_number, quotation_id, service_request_id, invoice_type, status,
                    payment_terms, currency_code, subtotal, discount_amount, taxable_subtotal,
                    is_vat_applied, vat_rate, vat_amount, grand_total, amount_paid, balance_due,
                    issued_at, DueDate, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, IssuedByUserId, IssuedByName,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, PreparedByStaffId,
                    HasBankOverride, created_at
                ) VALUES (
                    'INV-2026-0002', %s, %s, 'Standard', 'Issued',
                    'Net 30 Days', 'AED', 850.00, 0.00, 850.00,
                    1, 5.00, 42.50, 892.50, 0.00, 892.50,
                    %s, %s, 0, '', '',
                    'Drain valve actuator motor replacement and drain cycle verification.', 'Invoiced on Net 30 Days payment terms.',
                    2, 'Ahmed Rahman', 2, 'Ahmed Rahman',
                    'Operations Lead', 'Al Barsha Central Laundry', '+97148899123', 'Street 23B, Al Barsha Industrial, Dubai, UAE',
                    'Commercial Washer Extractor Primus RX180', 'Ahmed Rahman', 1,
                    0, %s
                )
            """, (q7_id, sr10_id, now - datetime.timedelta(hours=6), now + datetime.timedelta(days=30), now - datetime.timedelta(hours=6)))
            inv2_id = cur.lastrowid

            cur.execute("""
                INSERT INTO invoice_items (invoice_id, item_description, quantity, unit_price, total_price)
                VALUES
                (%s, 'Motorized Drain Valve Assembly 3 inch', 1, 600.00, 600.00),
                (%s, 'Labor: Installation & Commissioning Labor', 1, 250.00, 250.00)
            """, (inv2_id, inv2_id))
            print(f"✓ SR-2026-0010 → QT-2026-0007 → INV-2026-0002 seeded (ID: {inv2_id}) — Tech Invoice Unpaid on Net 30 Days Terms.")

            # -------------------------------------------------------------
            # SCENARIO 11: Admin-Created Invoice via Admin Override (SR-2026-0011 → QT-2026-0008 → INV-2026-0003)
            # -------------------------------------------------------------
            print("\n11. Seeding Scenario 11: Admin Override & Paid Invoice (SR-2026-0011 → QT-2026-0008 → INV-2026-0003)...")
            cur.execute("""
                INSERT INTO service_requests (
                    reference_code, customer_id, business_name, contact_person, customer_phone,
                    location_name, location_area, service_address, equipment_type, equipment_model,
                    problem_description, diagnostic_findings, recommended_scope, estimated_labor_hours,
                    diagnosed_at, closed_at, priority, status, service_type, creation_source, assigned_staff_member_id,
                    created_by_user_id, created_at, updated_at
                ) VALUES (
                    'SR-2026-0011', 4, 'Dubai Creek Laundry Hub', 'Dr. Tariq Mansoor', '+971509988776',
                    'Main Processing Facility', 'Dubai Creek Harbor', 'Retail Unit 8, Promenade East, Dubai, UAE', 'Commercial Dryer', 'Huebsch HT055',
                    'Dryer airflow sensor alarm tripping and gas burner failing to ignite.',
                    'Burner spark electrode degraded and exhaust blower blower fan clogged with heavy lint buildup.',
                    'Replace ignition electrode, clean exhaust blower runner, and verify safety interlocks.', 3.0,
                    %s, %s, 3, 'Completed', 'Standard', 'AdminPortal', 1,
                    1, %s, %s
                )
            """, (now - datetime.timedelta(days=5), now - datetime.timedelta(days=1), now - datetime.timedelta(days=6), now))
            sr11_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotations (
                    quotation_number, quotation_type, service_request_id, status, currency_code,
                    subtotal, discount_amount, taxable_subtotal, is_vat_applied, vat_rate, vat_amount, grand_total,
                    ValidUntil, PaymentTerms, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, SignatoryName, SignatoryDesignation,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, DiagnosticFindingsSnapshot, RecommendedScopeSnapshot,
                    PreparedByStaffId, created_at, updated_at
                ) VALUES (
                    'QT-2026-0008', 'Service', %s, 'Invoiced', 'AED',
                    1950.00, 0.00, 1950.00, 1, 5.00, 97.50, 2047.50,
                    %s, '', 0, '', '',
                    'Dryer burner electrode replacement and complete exhaust fan maintenance.', NULL,
                    1, 'admin', 'Mohammed Al-Amri', 'General Manager',
                    'Dr. Tariq Mansoor', 'Dubai Creek Laundry Hub', '+971509988776', 'Retail Unit 8, Promenade East, Dubai, UAE',
                    'Commercial Dryer Huebsch HT055', 'Ahmed Rahman',
                    'Burner spark electrode degraded and exhaust blower blower fan clogged.', 'Replace ignition electrode and clean blower.',
                    NULL, %s, %s
                )
            """, (sr11_id, now + datetime.timedelta(days=30), now - datetime.timedelta(days=3), now))
            q8_id = cur.lastrowid

            cur.execute("""
                INSERT INTO quotation_items (quotation_id, item_name, item_description, quantity, unit_price, total_price, unit, discount_amount, sort_order)
                VALUES
                (%s, 'Huebsch Gas Ignition Electrode Kit', 'OEM dual spark and flame sensor ignition kit', 1, 650.00, 650.00, 'KIT', 0.00, 0),
                (%s, 'Centrifugal Exhaust Blower Assembly', 'High-temperature aluminum exhaust blower runner', 1, 800.00, 800.00, 'PCS', 0.00, 1),
                (%s, 'Combustion Calibration & Field Labor', 'Gas pressure calibration, burner overhaul, and airflow safety validation', 1, 500.00, 500.00, 'HRS', 0.00, 2)
            """, (q8_id, q8_id, q8_id))

            cur.execute("""
                INSERT INTO invoices (
                    invoice_number, quotation_id, service_request_id, invoice_type, status,
                    payment_terms, currency_code, subtotal, discount_amount, taxable_subtotal,
                    is_vat_applied, vat_rate, vat_amount, grand_total, amount_paid, balance_due,
                    issued_at, DueDate, WarrantyDuration, WarrantyUnit, WarrantyDescription,
                    ScopeSummary, Notes, CreatedByUserId, CreatedByName, IssuedByUserId, IssuedByName,
                    CustomerNameSnapshot, CompanyNameSnapshot, PhoneSnapshot, ServiceAddressSnapshot,
                    EquipmentSummarySnapshot, TechnicianNameSnapshot, PreparedByStaffId,
                    HasBankOverride, created_at
                ) VALUES (
                    'INV-2026-0003', %s, %s, 'Standard', 'Paid',
                    '', 'AED', 1950.00, 0.00, 1950.00,
                    1, 5.00, 97.50, 2047.50, 2047.50, 0.00,
                    %s, %s, 0, '', '',
                    'Dryer burner electrode replacement and complete exhaust fan maintenance.', 'Commercial invoice issued by administration.',
                    1, 'admin', 1, 'admin',
                    'Dr. Tariq Mansoor', 'Dubai Creek Laundry Hub', '+971509988776', 'Retail Unit 8, Promenade East, Dubai, UAE',
                    'Commercial Dryer Huebsch HT055', 'Ahmed Rahman', NULL,
                    0, %s
                )
            """, (q8_id, sr11_id, now - datetime.timedelta(days=1), now + datetime.timedelta(days=30), now - datetime.timedelta(days=1)))
            inv3_id = cur.lastrowid

            cur.execute("""
                INSERT INTO invoice_items (invoice_id, item_description, quantity, unit_price, total_price)
                VALUES
                (%s, 'Huebsch Gas Ignition Electrode Kit', 1, 650.00, 650.00),
                (%s, 'Centrifugal Exhaust Blower Assembly', 1, 800.00, 800.00),
                (%s, 'Labor: Combustion Calibration & Field Labor', 1, 500.00, 500.00)
            """, (inv3_id, inv3_id, inv3_id))

            cur.execute("""
                INSERT INTO invoice_payments (invoice_id, amount, payment_date, payment_method, payment_reference, notes, created_at)
                VALUES (%s, 2047.50, %s, 'BankTransfer', 'FT-20260825-9988', 'Settled in full via corporate bank transfer to Emirates NBD.', %s)
            """, (inv3_id, now - datetime.timedelta(hours=12), now))
            print(f"✓ SR-2026-0011 → QT-2026-0008 → INV-2026-0003 seeded (ID: {inv3_id}) — Admin Override Invoice Settled via Bank Transfer.")

            conn.commit()
            print("\n" + "=" * 80)
            print("ALL 12 CANONICAL SCENARIOS SEEDED SUCCESSFULLY WITH 100% RELATIONAL INTEGRITY!")
            print("=" * 80)

    except Exception as e:
        conn.rollback()
        print(f"\n❌ Error during database seeding: {e}")
        raise e
    finally:
        conn.close()

if __name__ == "__main__":
    main()
