# 08. Database Requirements

**Document Code:** SRS-DOC-08  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Frozen Baseline (Lean Phase 1 Scope)  

---

## 1. Physical Database Architecture

The platform uses **MySQL 8.0+** running on the InnoDB storage engine with UTF8MB4 character encoding. All primary keys use `BIGINT AUTO_INCREMENT`. Financial fields strictly use `DECIMAL(12,2)`. Foreign keys enforce `RESTRICT` for parent accounts and `CASCADE` for parent-child line item relationships.

### Schema Summary: 13 DDL Tables + 2 SQL Views

```
Companies ─── Customers ─── ServiceRequests ─── Quotations ─── Invoices
    │             │              │                 │              │
    └─────────────┴── Equipment ─┴── ServiceHist ──┴─ QuoteItems ─┴─ InvItems
```

---

## 2. Physical DDL SQL Creation Scripts

```sql
-- 1. Companies Table
CREATE TABLE companies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(150) NOT NULL,
    trade_license_number VARCHAR(50) NULL,
    trn_number VARCHAR(15) NULL,
    address VARCHAR(255) NULL,
    city VARCHAR(50) NOT NULL DEFAULT 'Dubai',
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Customers Table
CREATE TABLE customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    company_id BIGINT NULL,
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Users Table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'Admin',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Equipment Table
CREATE TABLE equipment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_id BIGINT NOT NULL,
    equipment_type VARCHAR(50) NOT NULL,
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    serial_number VARCHAR(50) NOT NULL,
    location_notes VARCHAR(255) NULL,
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Service Requests Table
CREATE TABLE service_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reference_code VARCHAR(20) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    equipment_id BIGINT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'Normal',
    status VARCHAR(30) NOT NULL DEFAULT 'Pending Review',
    preferred_visit_date DATETIME NULL,
    problem_description TEXT NOT NULL,
    closed_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
    FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Quotations Table
CREATE TABLE quotations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    quotation_number VARCHAR(20) NOT NULL UNIQUE,
    service_request_id BIGINT NOT NULL,
    parent_quotation_id BIGINT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Draft',
    vat_rate DECIMAL(5,2) NOT NULL DEFAULT 5.00,
    currency_code VARCHAR(3) NOT NULL DEFAULT 'AED',
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    vat_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    grand_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (service_request_id) REFERENCES service_requests(id) ON DELETE RESTRICT,
    FOREIGN KEY (parent_quotation_id) REFERENCES quotations(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Quotation Items Table
CREATE TABLE quotation_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    quotation_id BIGINT NOT NULL,
    part_id BIGINT NULL,
    item_description VARCHAR(255) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Invoices Table
CREATE TABLE invoices (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_number VARCHAR(20) NOT NULL UNIQUE,
    quotation_id BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Issued',
    payment_terms VARCHAR(50) NOT NULL DEFAULT 'Net 30 Days',
    vat_rate DECIMAL(5,2) NOT NULL DEFAULT 5.00,
    currency_code VARCHAR(3) NOT NULL DEFAULT 'AED',
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    vat_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    grand_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    issued_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Invoice Items Table
CREATE TABLE invoice_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_id BIGINT NOT NULL,
    item_description VARCHAR(255) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 10. Equipment Service History Table
CREATE TABLE equipment_service_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    equipment_id BIGINT NOT NULL,
    service_request_id BIGINT NOT NULL,
    performed_by_user_id BIGINT NOT NULL,
    visit_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    work_summary TEXT NOT NULL,
    FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE RESTRICT,
    FOREIGN KEY (service_request_id) REFERENCES service_requests(id) ON DELETE RESTRICT,
    FOREIGN KEY (performed_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 11. Parts Table (Master Spare Parts Catalogue)
CREATE TABLE parts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    part_number VARCHAR(50) NOT NULL UNIQUE,
    part_name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price_aed DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    stock_status VARCHAR(20) NOT NULL DEFAULT 'In Stock',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 12. Staff Members Table
CREATE TABLE staff_members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    staff_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    expertise VARCHAR(150) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 13. Audit Logs Table (Targeted Status Transition Log Ledger)
CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    entity_name VARCHAR(50) NOT NULL,
    entity_id BIGINT NOT NULL,
    action VARCHAR(100) NOT NULL,
    performed_by_user_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (performed_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## 3. SQL Views

```sql
-- View 1: Customer History View
CREATE VIEW vw_customer_history AS
SELECT 
    c.id AS customer_id,
    CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
    c.email,
    c.phone,
    comp.company_name,
    COUNT(DISTINCT sr.id) AS total_service_requests,
    COUNT(DISTINCT q.id) AS total_quotations,
    COALESCE(SUM(inv.grand_total), 0.00) AS total_invoiced_aed
FROM customers c
LEFT JOIN companies comp ON c.company_id = comp.id
LEFT JOIN service_requests sr ON c.id = sr.customer_id
LEFT JOIN quotations q ON sr.id = q.service_request_id
LEFT JOIN invoices inv ON q.id = inv.quotation_id
WHERE c.is_archived = FALSE
GROUP BY c.id, c.first_name, c.last_name, c.email, c.phone, comp.company_name;

-- View 2: Equipment History View
CREATE VIEW vw_equipment_history AS
SELECT 
    e.id AS equipment_id,
    e.brand,
    e.model,
    e.serial_number,
    comp.company_name,
    esh.visit_date,
    esh.work_summary,
    sr.reference_code AS service_request_ref,
    u.username AS technician_name
FROM equipment e
JOIN companies comp ON e.company_id = comp.id
JOIN equipment_service_history esh ON e.id = esh.equipment_id
JOIN service_requests sr ON esh.service_request_id = sr.id
JOIN users u ON esh.performed_by_user_id = u.id
WHERE e.is_archived = FALSE;
```
