#!/usr/bin/env python3
"""
MAGNAVOLT — Database Integrity, Cardinality & Revision Consistency Audit Script
===============================================================================
Performs deep structural and data checks:
1. Unique document numbers (quotations, invoices, service requests).
2. Quotation & Invoice relational linkages and foreign key integrity.
3. Quotation Cardinality: Exactly <= 1 active quotation per Service Request.
4. Revision Integrity: Superseded revisions have ParentQuotationId and status 'Revised'.
5. Invoice Cardinality: Exactly <= 1 final invoice per Service Request.
6. Zero invoices linked to superseded quotation revisions.
7. Commercial Quotation Independence: Zero service_request_id on Commercial Proposals.
8. Complete Diagnostic Matrix Table output for all Service Requests.
"""

import pymysql

conn = pymysql.connect(
    host="localhost",
    user="root",
    password="",
    database="magnavolt_db",
    cursorclass=pymysql.cursors.DictCursor
)

errors = []
warnings = []
passes = []

def record_pass(msg):
    passes.append(msg)
    print(f"  [PASS] {msg}")

def record_error(msg):
    errors.append(msg)
    print(f"  [FAIL] {msg}")

def record_warning(msg):
    warnings.append(msg)
    print(f"  [WARN] {msg}")

with conn.cursor() as cur:
    print("=" * 90)
    print("MAGNAVOLT DATABASE INTEGRITY & CARDINALITY AUDIT")
    print("=" * 90)

    # 1. Duplicate Document Numbers
    print("\n--- 1. Unique Document Number Checks ---")
    cur.execute("SELECT quotation_number, COUNT(*) as c FROM quotations GROUP BY quotation_number HAVING c > 1")
    dupe_quotes = cur.fetchall()
    if dupe_quotes:
        record_error(f"Found duplicate quotation numbers: {dupe_quotes}")
    else:
        record_pass("All quotation numbers are strictly unique.")

    cur.execute("SELECT invoice_number, COUNT(*) as c FROM invoices GROUP BY invoice_number HAVING c > 1")
    dupe_invs = cur.fetchall()
    if dupe_invs:
        record_error(f"Found duplicate invoice numbers: {dupe_invs}")
    else:
        record_pass("All invoice numbers are strictly unique.")

    cur.execute("SELECT reference_code, COUNT(*) as c FROM service_requests GROUP BY reference_code HAVING c > 1")
    dupe_srs = cur.fetchall()
    if dupe_srs:
        record_error(f"Found duplicate service request reference codes: {dupe_srs}")
    else:
        record_pass("All service request reference codes are strictly unique.")

    # 2. Service Request & Quotation Linkages
    print("\n--- 2. Quotation Relational Linkage Checks ---")
    cur.execute("""
        SELECT q.id, q.quotation_number, q.service_request_id
        FROM quotations q
        LEFT JOIN service_requests sr ON q.service_request_id = sr.id
        WHERE q.quotation_type = 'Service' AND (q.service_request_id IS NULL OR sr.id IS NULL)
    """)
    orphaned_service_quotes = cur.fetchall()
    if orphaned_service_quotes:
        record_error(f"Found orphaned service quotations: {orphaned_service_quotes}")
    else:
        record_pass("All service quotations link to valid, existing Service Requests.")

    cur.execute("""
        SELECT q.id, q.quotation_number, q.service_request_id
        FROM quotations q
        WHERE q.quotation_type = 'Commercial' AND q.service_request_id IS NOT NULL
    """)
    polluted_commercial_quotes = cur.fetchall()
    if polluted_commercial_quotes:
        record_error(f"Found commercial quotations with illegal service request links: {polluted_commercial_quotes}")
    else:
        record_pass("All commercial quotations are 100% standalone with NULL service_request_id.")

    # 3. Invoice Relational Linkages & Superseded Invoice Guard
    print("\n--- 3. Invoice Relational Linkage & Superseded Invoice Checks ---")
    cur.execute("""
        SELECT i.id, i.invoice_number, i.quotation_id, i.service_request_id, q.service_request_id as quote_sr_id
        FROM invoices i
        LEFT JOIN quotations q ON i.quotation_id = q.id
        WHERE i.quotation_id IS NOT NULL AND (q.id IS NULL OR (i.service_request_id IS NOT NULL AND q.service_request_id IS NOT NULL AND i.service_request_id != q.service_request_id))
    """)
    mismatched_invoices = cur.fetchall()
    if mismatched_invoices:
        record_error(f"Found mismatched invoice linkages: {mismatched_invoices}")
    else:
        record_pass("All invoices correctly align with their underlying quotation and service request.")

    # Check if any invoice is linked to a superseded quotation revision (status = 'Revised')
    cur.execute("""
        SELECT i.id, i.invoice_number, q.id as quote_id, q.quotation_number, q.status as quote_status
        FROM invoices i
        JOIN quotations q ON i.quotation_id = q.id
        WHERE q.status = 'Revised'
    """)
    superseded_invoices = cur.fetchall()
    if superseded_invoices:
        record_error(f"Found invoices linked to superseded quotation revisions: {superseded_invoices}")
    else:
        record_pass("Zero invoices are linked to superseded quotation revisions.")

    # 4. Foreign Key Creator and Staff Integrity
    print("\n--- 4. User & Staff Entity Reference Checks ---")
    cur.execute("""
        SELECT q.id, q.quotation_number, q.CreatedByUserId
        FROM quotations q
        LEFT JOIN users u ON q.CreatedByUserId = u.id
        WHERE q.CreatedByUserId IS NOT NULL AND u.id IS NULL
    """)
    invalid_quote_creators = cur.fetchall()
    if invalid_quote_creators:
        record_error(f"Found quotations with invalid CreatedByUserId: {invalid_quote_creators}")
    else:
        record_pass("All quotation creators reference valid users.")

    cur.execute("""
        SELECT q.id, q.quotation_number, q.PreparedByStaffId
        FROM quotations q
        LEFT JOIN staff_members s ON q.PreparedByStaffId = s.id
        WHERE q.PreparedByStaffId IS NOT NULL AND s.id IS NULL
    """)
    invalid_quote_staff = cur.fetchall()
    if invalid_quote_staff:
        record_error(f"Found quotations with invalid PreparedByStaffId: {invalid_quote_staff}")
    else:
        record_pass("All quotation prepared-by staff reference valid staff members.")

    cur.execute("""
        SELECT sr.id, sr.reference_code, sr.assigned_staff_member_id
        FROM service_requests sr
        LEFT JOIN staff_members s ON sr.assigned_staff_member_id = s.id
        WHERE sr.assigned_staff_member_id IS NOT NULL AND s.id IS NULL
    """)
    invalid_sr_staff = cur.fetchall()
    if invalid_sr_staff:
        record_error(f"Found service requests with invalid assigned_staff_member_id: {invalid_sr_staff}")
    else:
        record_pass("All service request assigned technicians reference valid staff members.")

    # 5. Impossible Status Combinations
    print("\n--- 5. Lifecycle Invariant Checks ---")
    cur.execute("""
        SELECT sr.id, sr.reference_code, sr.status, sr.assigned_staff_member_id, i.invoice_number
        FROM service_requests sr
        JOIN invoices i ON sr.id = i.service_request_id
        WHERE sr.status IN ('PendingReview', 'InspectionRequired', 'InProgress')
    """)
    premature_sr_invoices = cur.fetchall()
    if premature_sr_invoices:
        record_error(f"Found premature invoices on non-completed service requests: {premature_sr_invoices}")
    else:
        record_pass("Zero premature invoices on non-completed service requests.")

    cur.execute("""
        SELECT sr.id, sr.reference_code, sr.assigned_staff_member_id, q.quotation_number, q.CreatedByName
        FROM service_requests sr
        JOIN quotations q ON sr.id = q.service_request_id
        WHERE sr.assigned_staff_member_id IS NULL AND q.CreatedByName != 'admin'
    """)
    invalid_unassigned_tech_quotes = cur.fetchall()
    if invalid_unassigned_tech_quotes:
        record_error(f"Found technician-created quotes on unassigned tickets: {invalid_unassigned_tech_quotes}")
    else:
        record_pass("Zero corrupted technician-created quotes on unassigned tickets (Admin Override only).")

    # 6. Service Request Cardinality & Diagnostic Matrix Report
    print("\n--- 6. Service Request Cardinality & Diagnostic Matrix ---")
    cur.execute("""
        SELECT sr.id, sr.reference_code, sr.status, sr.business_name, sr.contact_person
        FROM service_requests sr
        ORDER BY sr.id
    """)
    service_requests = cur.fetchall()

    print("\n" + "-" * 115)
    print(f"{'Service Request':<16} | {'Quotation Family':<18} | {'Total Quotes':<12} | {'Revisions':<10} | {'Active Quote':<18} | {'Final Invoice':<16} | {'Integrity'}")
    print("-" * 115)

    for sr in service_requests:
        sr_id = sr["id"]
        sr_ref = sr["reference_code"]

        # Fetch quotations for this SR
        cur.execute("SELECT id, quotation_number, status, parent_quotation_id FROM quotations WHERE service_request_id = %s ORDER BY id", (sr_id,))
        sr_quotes = cur.fetchall()

        # Fetch invoices for this SR
        cur.execute("SELECT id, invoice_number, status, quotation_id FROM invoices WHERE service_request_id = %s", (sr_id,))
        sr_invoices = cur.fetchall()

        # Count families (Root quotations with parent_quotation_id IS NULL)
        root_quotes = [q for q in sr_quotes if q["parent_quotation_id"] is None]
        active_quotes = [q for q in sr_quotes if q["status"] not in ("Revised", "Rejected")]
        superseded_quotes = [q for q in sr_quotes if q["status"] == "Revised"]

        num_families = len(root_quotes)
        num_active_quotes = len(active_quotes)
        num_invoices = len(sr_invoices)

        family_str = root_quotes[0]["quotation_number"] if root_quotes else "None"
        total_quotes_str = str(len(sr_quotes)) if sr_quotes else "0"
        revisions_str = f"v{len(sr_quotes)}" if len(sr_quotes) > 1 else ("v1" if sr_quotes else "None")
        active_quote_str = active_quotes[0]["quotation_number"] if active_quotes else "None"
        invoice_str = sr_invoices[0]["invoice_number"] if sr_invoices else "None"

        # Cardinality rules:
        # 1. num_families must be <= 1 (No accidental multiple independent quotation families)
        # 2. num_active_quotes must be <= 1 (At most 1 active quotation at any time)
        # 3. num_invoices must be <= 1 (At most 1 final invoice for normal completed job)
        integrity = "PASS"
        if num_families > 1:
            integrity = "FAIL: Multi-Family"
            record_error(f"{sr_ref} has {num_families} independent quotation families!")
        elif num_active_quotes > 1:
            integrity = "FAIL: Multi-Active"
            record_error(f"{sr_ref} has {num_active_quotes} active quotations!")
        elif num_invoices > 1:
            integrity = "FAIL: Multi-Invoice"
            record_error(f"{sr_ref} has {num_invoices} invoices!")

        print(f"{sr_ref:<16} | {family_str:<18} | {total_quotes_str:<12} | {revisions_str:<10} | {active_quote_str:<18} | {invoice_str:<16} | {integrity}")

    print("-" * 115)

    # 7. Summary
    print("\n" + "=" * 90)
    print(f"DATABASE INTEGRITY & CARDINALITY AUDIT: PASSED: {len(passes)} | ERRORS: {len(errors)} | WARNINGS: {len(warnings)}")
    print("=" * 90)

if errors:
    exit(1)
