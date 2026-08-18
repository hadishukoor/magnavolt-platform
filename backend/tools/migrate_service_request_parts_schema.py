#!/usr/bin/env python3
"""
MAGNAVOLT Service Request Parts & Spare Parts Catalog Migration Script
1. Creates `service_request_parts` table.
2. Seeds exactly 3 realistic industrial spare parts in `parts` table if not present:
   - SP-MC-001: Washing Machine Motor Coupling (185.00 AED, Stock: 15)
   - SP-PB-002: Industrial Pump Bearing (240.00 AED, Stock: 10)
   - SP-HE-003: Heating Element 9kW (350.00 AED, Stock: 8)
"""

import pymysql
import sys

def migrate():
    try:
        conn = pymysql.connect(
            host="localhost",
            port=3306,
            user="root",
            password="",
            database="magnavolt_db",
            autocommit=True
        )
        cursor = conn.cursor()
        print("Connected to MySQL database 'magnavolt_db'.")

        # 1. Create service_request_parts table
        create_table_sql = """
        CREATE TABLE IF NOT EXISTS `service_request_parts` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `service_request_id` BIGINT NOT NULL,
            `part_id` BIGINT NOT NULL,
            `part_number` VARCHAR(50) NOT NULL,
            `part_name` VARCHAR(150) NOT NULL,
            `quantity` INT NOT NULL DEFAULT 1,
            `unit_price` DECIMAL(18,2) NOT NULL DEFAULT 0.00,
            `total_price` DECIMAL(18,2) NOT NULL DEFAULT 0.00,
            `notes` VARCHAR(255) NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            KEY `ix_service_request_parts_sr_id` (`service_request_id`),
            KEY `ix_service_request_parts_part_id` (`part_id`),
            CONSTRAINT `fk_srp_service_requests` FOREIGN KEY (`service_request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE,
            CONSTRAINT `fk_srp_parts` FOREIGN KEY (`part_id`) REFERENCES `parts` (`id`) ON DELETE RESTRICT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        """
        cursor.execute(create_table_sql)
        print("✓ Table `service_request_parts` created or verified successfully.")

        # 2. Seed exactly 3 realistic spare parts
        parts_to_seed = [
            (1, "SP-MC-001", "Washing Machine Motor Coupling", "Mechanical Components",
             "Heavy-duty flexible elastomer motor coupling for commercial washing extractors.", 15, 3, 185.00, 0, 1),
            (2, "SP-PB-002", "Industrial Pump Bearing", "Pumps & Hydraulics",
             "High-speed precision steel ball bearing assembly for industrial circulating pumps.", 10, 2, 240.00, 0, 1),
            (3, "SP-HE-003", "Heating Element 9kW", "Heating & Thermal",
             "9kW 3-Phase Incoloy immersion tubular heating element for commercial laundry boilers.", 8, 2, 350.00, 0, 1)
        ]

        for p in parts_to_seed:
            cursor.execute(
                """
                INSERT INTO `parts` (`id`, `part_number`, `part_name`, `category`, `description`, `stock_quantity`, `minimum_stock_quantity`, `default_selling_price`, `stock_status`, `is_active`, `created_at`, `updated_at`)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, UTC_TIMESTAMP(), UTC_TIMESTAMP())
                ON DUPLICATE KEY UPDATE
                    `part_name` = VALUES(`part_name`),
                    `category` = VALUES(`category`),
                    `description` = VALUES(`description`),
                    `stock_quantity` = VALUES(`stock_quantity`),
                    `minimum_stock_quantity` = VALUES(`minimum_stock_quantity`),
                    `default_selling_price` = VALUES(`default_selling_price`),
                    `stock_status` = VALUES(`stock_status`),
                    `is_active` = VALUES(`is_active`),
                    `updated_at` = UTC_TIMESTAMP();
                """,
                p
            )
            print(f"  ✓ Seeded/Updated part: {p[1]} — {p[2]} (Stock: {p[5]}, Price: AED {p[7]})")

        cursor.close()
        conn.close()
        print("✅ Service request parts & spare parts catalog migration completed successfully.")

    except Exception as e:
        print(f"❌ Migration failed: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    migrate()
