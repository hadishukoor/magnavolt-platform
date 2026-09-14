import pymysql

conn = pymysql.connect(
    host='localhost',
    user='root',
    password='',
    database='magnavolt_db',
    port=3306
)

with conn.cursor() as cursor:
    cursor.execute("SELECT id, company_name, trade_license_number, trn_number, address, ContactPhone, ContactEmail, Website FROM companies")
    rows = cursor.fetchall()
    print(f"Total Companies in DB: {len(rows)}")
    for r in rows:
        print(f"ID={r[0]}: Name='{r[1]}', License='{r[2]}', TRN='{r[3]}', Address='{r[4]}', Phone='{r[5]}', Email='{r[6]}', Web='{r[7]}'")

    # Update company 1 to official MAGNAVOLT information
    cursor.execute("""
        UPDATE companies 
        SET company_name = 'MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C',
            trade_license_number = 'CN-6650361',
            trn_number = NULL,
            address = 'Musaffah 32, Abu Dhabi, United Arab Emirates',
            city = 'Abu Dhabi',
            ContactPhone = '+971 55 962 0032',
            ContactEmail = 'admin@magnavoltuae.com',
            Website = 'magnavoltuae.com',
            DefaultFooterText = 'MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com',
            QuotationFooterText = 'MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com',
            InvoiceFooterText = 'MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com'
        WHERE id = 1
    """)

    # Also clean up any other company records that had the legacy CN-1092834 or old info copied over
    cursor.execute("""
        UPDATE companies
        SET trade_license_number = NULL
        WHERE trade_license_number = 'CN-1092834' AND id != 1
    """)
    cursor.execute("""
        UPDATE companies
        SET trn_number = NULL
        WHERE trn_number = '100492817200003' AND id != 1
    """)
    cursor.execute("""
        UPDATE companies
        SET ContactPhone = '+971 55 962 0032'
        WHERE ContactPhone = '+971 4 888 9900' OR ContactPhone = '8559628032'
    """)
    cursor.execute("""
        UPDATE companies
        SET ContactEmail = 'admin@magnavoltuae.com'
        WHERE ContactEmail = 'info@magnavolt.ae' OR ContactEmail = 'service@magnavolt.ae' OR ContactEmail = 'info@magnavoltuae.com'
    """)
    conn.commit()
    print("✓ Successfully updated DB company rows")
conn.close()
