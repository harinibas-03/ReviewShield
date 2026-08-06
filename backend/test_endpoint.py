import os
os.environ['REVIEW_API_PROVIDER'] = 'apify'
os.environ['REVIEW_API_KEY'] = 'fake_key'

from app import app
import json

# Mock the function
import review_provider
def mock_fetch(asin, api_key):
    return {
        "product_title": "Fake Product",
        "product_image": "http://example.com/img.png",
        "rating": 4.5,
        "review_count": 1,
        "reviews": [
            {
                "author": "Alice",
                "rating": 5.0,
                "date": "2026-08-01",
                "verified": True,
                "text": "This product is amazing!"
            }
        ]
    }
review_provider.fetch_reviews_from_apify = mock_fetch

client = app.test_client()

response = client.post('/api/product-analyzer', json={
    'url': 'https://www.amazon.in/product-reviews/B0DRVHLG3M/?reviewerType=all_reviews'
})

print(f"Status Code: {response.status_code}")
print(f"Response JSON Keys: {response.get_json().keys()}")
if 'reviews' in response.get_json():
    print(f"First review analyzed verdict: {response.get_json()['reviews'][0]['verdict']}")
