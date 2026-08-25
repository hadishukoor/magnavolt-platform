import pymysql

def run_migration():
    conn = pymysql.connect(host="localhost", port=3306, user="root", password="", database="magnavolt_db")
    cursor = conn.cursor()

    columns_to_add = {
        "quotations": [
            ("quotation_type", "VARCHAR(20) NOT NULL DEFAULT 'Service'"),
            ("customer_id", "BIGINT NULL"),
            ("project_name", "VARCHAR(200) NULL"),
            ("customer_reference", "VARCHAR(100) NULL"),
            ("attention_to", "VARCHAR(150) NULL"),
            ("delivery_terms", "VARCHAR(200) NULL"),
            ("delivery_timeline", "VARCHAR(100) NULL"),
            ("installation_scope", "TEXT NULL"),
            ("exclusions", "TEXT NULL"),
            ("general_terms", "TEXT NULL"),
            ("additional_charges", "DECIMAL(12, 2) NOT NULL DEFAULT 0.00"),
            ("additional_charges_description", "VARCHAR(255) NULL"),
            ("CustomerEmailSnapshot", "VARCHAR(150) NULL"),
            ("CustomerTrnSnapshot", "VARCHAR(100) NULL")
        ],
        "quotation_items": [
            ("item_name", "VARCHAR(200) NULL"),
            ("brand", "VARCHAR(100) NULL"),
            ("model", "VARCHAR(100) NULL"),
            ("unit", "VARCHAR(20) NOT NULL DEFAULT 'PCS'"),
            ("discount_amount", "DECIMAL(12, 2) NOT NULL DEFAULT 0.00"),
            ("sort_order", "INT NOT NULL DEFAULT 0")
        ]
    }

    for table, cols in columns_to_add.items():
        cursor.execute(f"DESCRIBE {table};")
        existing_cols = {row[0].lower() for row in cursor.fetchall()}
        for col_name, col_type in cols:
            if col_name.lower() not in existing_cols:
                print(f"Adding column `{col_name}` ({col_type}) to `{table}`...")
                cursor.execute(f"ALTER TABLE `{table}` ADD COLUMN `{col_name}` {col_type};")
            else:
                print(f"Column `{col_name}` already exists in `{table}`.")

    # Make service_request_id nullable in quotations
    cursor.execute("DESCRIBE quotations;")
    for row in cursor.fetchall():
        if row[0].lower() == "service_request_id" and row[2].upper() == "NO":
            print("Making `service_request_id` nullable in `quotations` table...")
            cursor.execute("ALTER TABLE `quotations` MODIFY COLUMN `service_request_id` BIGINT NULL;")

    # Expand item_description length in quotation_items
    cursor.execute("ALTER TABLE `quotation_items` MODIFY COLUMN `item_description` VARCHAR(500) NOT NULL;")

    conn.commit()
    conn.close()
    print("Commercial Quotation Schema Migration Completed Successfully.")

if __name__ == "__main__":
    run_migration()
