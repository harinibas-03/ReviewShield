from playwright.sync_api import sync_playwright
from playwright_stealth import stealth

def test_amazon_reviews():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
            viewport={'width': 1280, 'height': 800}
        )
        page = context.new_page()
        stealth(page)
        
        url = "https://www.amazon.in/product-reviews/B0DRVHLG3M/?reviewerType=all_reviews"
        print(f"Navigating to {url}...")
        
        response = page.goto(url, wait_until='domcontentloaded')
        
        if response:
            print(f"Status: {response.status}")
            print(f"Final URL: {page.url}")
        else:
            print("No response object returned.")
            
        page.wait_for_timeout(3000)
        
        print(f"Current URL after wait: {page.url}")
        title = page.title()
        print(f"Page Title: {title}")
        
        # Check for review elements
        review_elements = page.locator('[data-hook="review"]')
        count = review_elements.count()
        print(f"Number of reviews found: {count}")
        
        if count > 0:
            first_review = review_elements.first.inner_text()
            print("First Review Snippet:")
            print(first_review[:200].replace('\n', ' '))
        
        if "signin" in page.url.lower():
            print("Redirected to sign-in page.")
        if "captcha" in page.content().lower() or 'type="hidden" name="amzn"' in page.content():
            print("CAPTCHA detected.")
            
        browser.close()

if __name__ == "__main__":
    test_amazon_reviews()
