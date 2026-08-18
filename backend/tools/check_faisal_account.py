import urllib.request
import urllib.error
import json

BASE_URL = "http://localhost:5042"

def main():
    # Login as admin
    url = f"{BASE_URL}/api/auth/login"
    body = json.dumps({"username": "admin", "password": "admin123"}).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req) as resp:
            token = json.loads(resp.read().decode("utf-8"))["token"]
    except Exception as e:
        print("Admin login failed:", e)
        return

    # Get staff list
    url = f"{BASE_URL}/api/staff?includeInactive=true"
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}"}, method="GET")
    with urllib.request.urlopen(req) as resp:
        staff = json.loads(resp.read().decode("utf-8"))

    for s in staff:
        print(f"Staff {s['id']}: {s['staffName']} | HasAccount: {s['hasAccount']} | Username: {s.get('username')} | Active: {s['isActive']}")

if __name__ == "__main__":
    main()
