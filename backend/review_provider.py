import os
import re
import requests
from urllib.parse import urlparse

def extract_asin(url):
    """Extract Amazon ASIN from the given URL."""
    # Matches typical ASIN patterns (10 uppercase alphanumeric characters)
    match = re.search(r'(?:/dp/|/product/|/product-reviews/|/aw/d/)([A-Z0-9]{10})', url)
    if match:
        return match.group(1)
    
    # Try query parameters if not in path (e.g. ?asin=...)
    match = re.search(r'[\?&]asin=([A-Z0-9]{10})', url, re.IGNORECASE)
    if match:
        return match.group(1)

    # Some old-style URLs have ASIN at the end
    match = re.search(r'/([A-Z0-9]{10})(?:[/?]|$)', url)
    if match:
        return match.group(1)

    return None

def fetch_reviews_from_apify(asin, api_key):
    """Fetch reviews from Apify's Amazon Reviews Scraper."""
    # Apify actor: junglee~amazon-reviews-scraper
    url = f"https://api.apify.com/v2/acts/junglee~amazon-reviews-scraper/run-sync-get-dataset-items?token={api_key}"
    
    payload = {
        "productUrls": [
            { "url": f"https://www.amazon.in/dp/{asin}" }
        ],
        "maxReviews": 20,
        "sort": "recent"
    }
    
    print(f"[Provider] Making request to Apify for ASIN: {asin}")
    response = requests.post(url, json=payload, timeout=60)
    
    if response.status_code != 200 and response.status_code != 201:
        print(f"[Provider] Apify request failed with status: {response.status_code}")
        print(f"[Provider] Error: {response.text}")
        return None
        
    dataset_items = response.json()
    if not dataset_items:
        print("[Provider] Apify returned an empty dataset.")
        return None
    
    # DEBUG: Print the first raw item to inspect field names
    import json
    print("[Provider] First raw item from Apify:")
    print(json.dumps(dataset_items[0], indent=2))
        
    # Process dataset items
    product_title = ""
    product_image = ""
    rating = 0.0
    review_count = 0
    reviews = []
    
    for item in dataset_items:
        # Extract product details from the first available item
        if not product_title and item.get("productTitle"):
            product_title = item.get("productTitle")
        if not product_image and item.get("productImage"):
            product_image = item.get("productImage")
        if not rating and item.get("productRating"):
            # Ensure safe conversion
            try:
                rating = float(item.get("productRating", "").split(" ")[0])
            except (ValueError, AttributeError):
                rating = 0.0
        
        text = item.get("reviewText") or item.get("reviewDescription") or ""
        
        if text:
            # Apify star rating is usually something like "5.0 out of 5 stars" or just "5.0"
            r_rating_str = str(item.get("reviewRating", "0"))
            try:
                r_rating = float(r_rating_str.split(" ")[0])
            except ValueError:
                r_rating = 0.0
                
            reviews.append({
                "author": item.get("reviewAuthor", "Amazon Customer"),
                "rating": r_rating,
                "date": item.get("reviewDate", ""),
                "verified": bool(item.get("isVerified", False)),
                "text": text
            })
            
    # Fallbacks if title wasn't returned
    if not product_title:
        product_title = f"Amazon Product (ASIN: {asin})"
        
    return {
        "product_title": product_title,
        "product_image": product_image,
        "rating": rating,
        "review_count": len(reviews), # Approximate based on what we fetched
        "reviews": reviews
    }

def get_reviews_from_api(product_url):
    """
    Main entry point for getting reviews via external API provider.
    Returns:
    {
        "product_title": str,
        "product_image": str,
        "rating": float,
        "review_count": int,
        "reviews": list
    }
    or None if extraction fails.
    """
    provider = os.environ.get("REVIEW_API_PROVIDER", "apify").lower()
    api_key = os.environ.get("REVIEW_API_KEY", "")
    
    asin = extract_asin(product_url)
    
    print(f"[Provider] Using: {provider}")
    
    if not asin:
        print("[Provider] Failed to extract ASIN from URL.")
        return None
        
    if provider == "apify":
        if not api_key:
            print("[Provider] Apify selected but REVIEW_API_KEY is not set.")
            return None
            
        data = fetch_reviews_from_apify(asin, api_key)
        
        if data:
            print(f"[Provider] Reviews Retrieved: {len(data['reviews'])}")
            print(f"[Provider] Product: {data['product_title']}")
            return data
        else:
            return None
    else:
        print(f"[Provider] Unknown provider: {provider}")
        return None
