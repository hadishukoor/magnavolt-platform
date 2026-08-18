#!/usr/bin/env python3
"""
MAGNAVOLT Refresh Tokens Database Schema Migration Script
Creates the `refresh_tokens` table in MySQL database.
"""

import pymysql
import sys

def migrate_refresh_tokens():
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

        create_table_sql = """
        CREATE TABLE IF NOT EXISTS `refresh_tokens` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `user_id` BIGINT NOT NULL,
            `token` VARCHAR(255) NOT NULL,
            `session_id` VARCHAR(100) NULL,
            `expires_at` DATETIME NOT NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `created_by_ip` VARCHAR(50) NULL,
            `revoked_at` DATETIME NULL,
            `revoked_by_ip` VARCHAR(50) NULL,
            `replaced_by_token` VARCHAR(255) NULL,
            PRIMARY KEY (`id`),
            UNIQUE KEY `ix_refresh_tokens_token` (`token`),
            KEY `ix_refresh_tokens_user_id` (`user_id`),
            KEY `ix_refresh_tokens_session_id` (`session_id`),
            CONSTRAINT `fk_refresh_tokens_users` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        """

        cursor.execute(create_table_sql)
        print("✓ Table `refresh_tokens` created or verified successfully.")

        cursor.close()
        conn.close()
        print("✅ Refresh tokens schema migration completed successfully.")

    except Exception as e:
        print(f"❌ Migration failed: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    migrate_refresh_tokens()
