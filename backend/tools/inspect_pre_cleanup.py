#!/usr/bin/env python3
import subprocess
import json

def run_db_query(sql):
    cmd = ['docker', 'exec', 'magnavolt-mysql', 'mysql', '-uroot', 'magnavolt_db', '-N', '-e', sql]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"DB Query failed: {res.stderr}")
    return res.stdout.strip()

def get_tables():
    sql = "SHOW TABLES;"
    raw = run_db_query(sql)
    return [line.strip() for line in raw.split("\n") if line.strip()]

def get_fk_relations():
    sql = """
    SELECT 
        TABLE_NAME, 
        COLUMN_NAME, 
        REFERENCED_TABLE_NAME, 
        REFERENCED_COLUMN_NAME
    FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = 'magnavolt_db'
      AND REFERENCED_TABLE_NAME IS NOT NULL;
    """
    raw = run_db_query(sql)
    fks = []
    for line in raw.split("\n"):
        if not line.strip(): continue
        parts = line.split("\t")
        fks.append({
            "table": parts[0],
            "column": parts[1],
            "ref_table": parts[2],
            "ref_column": parts[3]
        })
    return fks

def main():
    tables = get_tables()
    fks = get_fk_relations()
    
    print(f"Total tables: {len(tables)}\n")
    print(f"{'Table Name':32} | {'Rows':6} | {'FK Dependencies (Incoming / Outgoing)'}")
    print("-" * 80)
    
    table_stats = []
    for t in sorted(tables):
        cnt = int(run_db_query(f"SELECT COUNT(*) FROM `{t}`;"))
        outgoing = [f"{fk['column']} -> {fk['ref_table']}" for fk in fks if fk['table'] == t]
        incoming = [f"{fk['table']}.{fk['column']}" for fk in fks if fk['ref_table'] == t]
        
        fk_desc = []
        if outgoing:
            fk_desc.append("Out: " + ", ".join(outgoing))
        if incoming:
            fk_desc.append("In: " + ", ".join(incoming))
        fk_str = " | ".join(fk_desc) if fk_desc else "None"
        
        table_stats.append({
            "table": t,
            "rows": cnt,
            "outgoing": outgoing,
            "incoming": incoming,
            "fk_str": fk_str
        })
        print(f"{t:32} | {cnt:6} | {fk_str[:80]}")

if __name__ == "__main__":
    main()
