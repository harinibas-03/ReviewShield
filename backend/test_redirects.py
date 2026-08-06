import requests

url = "https://www.amazon.in/product-reviews/B0DRVHLG3M/?reviewerType=all_reviews"
headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Connection': 'keep-alive',
    'Upgrade-Insecure-Requests': '1'
}

response = requests.get(url, headers=headers, allow_redirects=True)

print(f"Final Status: {response.status_code}")
print(f"Final URL: {response.url}")
print("--- Redirect History ---")
for resp in response.history:
    print(f"Status: {resp.status_code} | URL: {resp.url}")
    print("Response Headers:")
    for k, v in resp.headers.items():
        print(f"  {k}: {v}")
    print("------------------------")

print("--- Final Headers ---")
for k, v in response.headers.items():
    print(f"  {k}: {v}")
