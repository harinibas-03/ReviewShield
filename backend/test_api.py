import urllib.request
import json

BASE = "http://127.0.0.1:5000/api"

def make_req(url, data=None, method="GET", token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    body = json.dumps(data).encode('utf-8') if data else None
    req = urllib.request.Request(f"{BASE}{url}", data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        print(f"HTTP Error {e.code}: {e.read().decode('utf-8')}")
        return None

def run_tests():
    print("--- 1. Testing Auth Login ---")
    login_res = make_req("/auth/login", {"email": "consumer@example.com", "password": "password123", "role": "consumer"}, method="POST")
    assert login_res and "token" in login_res, "Login failed!"
    token = login_res["token"]
    print("Login successful! User ID:", login_res["user"]["UserID"])

    print("\n--- 2. Testing Users CRUD ---")
    users = make_req("/users", token=token)
    print("Users count:", len(users))

    print("\n--- 3. Testing Products CRUD ---")
    prods = make_req("/products")
    print("Products count:", len(prods))
    new_prod = make_req("/products", {"ProductName": "Test Widget", "Category": "Electronics", "BusinessID": 2}, method="POST")
    print("Created product:", new_prod["ProductName"], "ID:", new_prod["ProductID"])

    print("\n--- 4. Testing Reviews & AI Analysis CRUD ---")
    new_rev = make_req("/reviews", {"ProductID": new_prod["ProductID"], "UserID": 1, "ReviewText": "100% MUST BUY best product ever!!", "Rating": 5.0}, method="POST")
    print("Created review ID:", new_rev["ReviewID"], "Analysis Prediction:", new_rev["Analysis"]["Prediction"])

    print("\n--- 5. Testing Reports CRUD ---")
    new_report = make_req("/reports", {"ReviewID": new_rev["ReviewID"], "ReportedBy": 1, "Reason": "Coordinated spam"}, method="POST")
    print("Created report ID:", new_report["ReportID"], "Status:", new_report["Status"])

    print("\n--- 6. Testing Business Analytics ---")
    analytics = make_req("/analytics/business/2")
    print("Business Trust Score:", analytics["OverallTrustScore"], "Total Reviews:", analytics["TotalReviews"])

    print("\n--- 7. Testing Admin Overview ---")
    overview = make_req("/admin/overview")
    print("Admin overview total users:", overview["totalUsers"], "Total Reviews:", overview["totalReviews"])

    print("\nALL BACKEND API TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    run_tests()
