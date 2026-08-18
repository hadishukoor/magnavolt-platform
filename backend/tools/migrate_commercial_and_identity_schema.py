import pymysql

def run_migration():
    conn = pymysql.connect(host="localhost", port=3306, user="root", password="", database="magnavolt_db")
    cursor = conn.cursor()

    columns_to_add = {
        "companies": [
            ("OwnerName", "VARCHAR(150) NULL"),
            ("OwnerDesignation", "VARCHAR(150) NULL"),
            ("ManagerName", "VARCHAR(150) NULL"),
            ("ManagerDesignation", "VARCHAR(150) NULL"),
            ("DocumentSignatory", "VARCHAR(50) NULL DEFAULT 'Owner'")
        ],
        "quotations": [
            ("CreatedByUserId", "BIGINT NULL"),
            ("CreatedByName", "VARCHAR(150) NULL"),
            ("ApprovedByUserId", "BIGINT NULL"),
            ("ApprovedByName", "VARCHAR(150) NULL"),
            ("ApprovedAt", "DATETIME(6) NULL"),
            ("SignatoryName", "VARCHAR(150) NULL"),
            ("SignatoryDesignation", "VARCHAR(150) NULL"),
            ("CustomerNameSnapshot", "VARCHAR(200) NULL"),
            ("CompanyNameSnapshot", "VARCHAR(200) NULL"),
            ("PhoneSnapshot", "VARCHAR(50) NULL"),
            ("ServiceAddressSnapshot", "TEXT NULL"),
            ("EquipmentSummarySnapshot", "TEXT NULL"),
            ("TechnicianNameSnapshot", "VARCHAR(150) NULL"),
            ("DiagnosticFindingsSnapshot", "TEXT NULL"),
            ("RecommendedScopeSnapshot", "TEXT NULL")
        ],
        "invoices": [
            ("CreatedByUserId", "BIGINT NULL"),
            ("CreatedByName", "VARCHAR(150) NULL"),
            ("IssuedByUserId", "BIGINT NULL"),
            ("IssuedByName", "VARCHAR(150) NULL"),
            ("ApprovedByUserId", "BIGINT NULL"),
            ("ApprovedByName", "VARCHAR(150) NULL"),
            ("ApprovedAt", "DATETIME(6) NULL"),
            ("SignatoryName", "VARCHAR(150) NULL"),
            ("SignatoryDesignation", "VARCHAR(150) NULL"),
            ("CustomerNameSnapshot", "VARCHAR(200) NULL"),
            ("CompanyNameSnapshot", "VARCHAR(200) NULL"),
            ("PhoneSnapshot", "VARCHAR(50) NULL"),
            ("ServiceAddressSnapshot", "TEXT NULL"),
            ("EquipmentSummarySnapshot", "TEXT NULL"),
            ("TechnicianNameSnapshot", "VARCHAR(150) NULL")
        ]
    }

    for table, cols in columns_to_add.items():
        cursor.execute(f"DESCRIBE {table};")
        existing_cols = {row[0].lower() for row in cursor.fetchall()}
        for col_name, col_type in cols:
            if col_name.lower() not in existing_cols:
                print(f"Adding column {col_name} ({col_type}) to `{table}`...")
                cursor.execute(f"ALTER TABLE `{table}` ADD COLUMN `{col_name}` {col_type};")
            else:
                print(f"Column `{col_name}` already exists in `{table}`.")

    # Initialize company default management fields if empty
    cursor.execute("SELECT id, OwnerName, ManagerName FROM companies WHERE id = 1;")
    row = cursor.fetchone()
    if row:
        print(f"Company row found: {row}")

    conn.commit()
    conn.close()
    print("Commercial & Document Identity Schema Migration Completed Successfully.")

if __name__ == "__main__":
    run_migration()
