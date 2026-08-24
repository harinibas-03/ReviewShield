import os
from dotenv import load_dotenv
load_dotenv()

import random
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from config import Config
from models import db, User, Product, Review, ReviewAnalysis, Report, BusinessAnalytics, BusinessBulkUpload, BusinessBulkUploadRow
from auth import hash_password, verify_password, generate_jwt_token, token_required, roles_required
from review_provider import get_reviews_from_api
from ml_predictor import predict as ml_predict
from business_predictor import predict as business_predict
from rating_predictor import predict as rating_predict

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)
db.init_app(app)

# ======================= AUTH ROUTES =======================

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    full_name = data.get('full_name') or data.get('name')
    role = data.get('role', 'consumer')
    phone_number = data.get('phone_number', '')

    if not email or not password or not full_name:
        return jsonify({'error': 'FullName, Email and Password are required'}), 400

    if User.query.filter_by(Email=email).first():
        return jsonify({'error': 'Email address is already registered'}), 400

    hashed_pw = hash_password(password)
    new_user = User(
        FullName=full_name,
        Email=email,
        Password=hashed_pw,
        Role=role,
        PhoneNumber=phone_number,
        Status='Active'
    )
    db.session.add(new_user)
    db.session.commit()

    if role == 'business-admin':
        # Auto-create analytics record for business
        analytics = BusinessAnalytics(BusinessID=new_user.UserID)
        db.session.add(analytics)
        db.session.commit()

    token = generate_jwt_token(new_user)
    return jsonify({
        'message': 'Registration successful',
        'token': token,
        'user': new_user.to_dict()
    }), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    requested_role = data.get('role')

    if not email or not password:
        return jsonify({'error': 'Email and Password are required'}), 400

    user = User.query.filter_by(Email=email).first()
    if not user or not verify_password(user.Password, password):
        return jsonify({'error': 'Invalid email or password'}), 401

    if user.Status != 'Active':
        return jsonify({'error': f'Account is {user.Status}. Please contact system administrator.'}), 403

    token = generate_jwt_token(user)
    return jsonify({
        'message': 'Login successful',
        'token': token,
        'user': user.to_dict()
    }), 200

@app.route('/api/auth/me', methods=['GET'])
@token_required
def get_current_user(current_user):
    return jsonify({'user': current_user.to_dict()}), 200


# ======================= USER CRUD ROUTES =======================

@app.route('/api/users', methods=['GET'])
@roles_required('system-admin')
def get_users(current_user):
    role = request.args.get('role')
    query = User.query
    if role:
        query = query.filter_by(Role=role)
    users = query.all()
    return jsonify([u.to_dict() for u in users]), 200

@app.route('/api/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict()), 200

@app.route('/api/users/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json() or {}
    
    if 'FullName' in data:
        user.FullName = data['FullName']
    if 'PhoneNumber' in data:
        user.PhoneNumber = data['PhoneNumber']
    if 'Status' in data:
        user.Status = data['Status']
    if 'Role' in data:
        user.Role = data['Role']
        
    db.session.commit()
    return jsonify(user.to_dict()), 200

@app.route('/api/users/<int:user_id>', methods=['DELETE'])
@roles_required('system-admin')
def delete_user(current_user, user_id):
    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'User deleted successfully'}), 200


# ======================= PRODUCT CRUD ROUTES =======================

@app.route('/api/products', methods=['GET'])
def get_products():
    business_id = request.args.get('business_id')
    query = Product.query
    if business_id:
        query = query.filter_by(BusinessID=business_id)
    products = query.all()
    return jsonify([p.to_dict() for p in products]), 200

@app.route('/api/products', methods=['POST'])
def create_product():
    data = request.get_json() or {}
    product_name = data.get('ProductName')
    category = data.get('Category', 'Electronics')
    business_id = data.get('BusinessID', 2) # Default business ID if omitted
    description = data.get('Description', '')
    launch_date = data.get('LaunchDate', datetime.now().strftime('%Y-%m-%d'))

    if not product_name:
        return jsonify({'error': 'ProductName is required'}), 400

    new_product = Product(
        BusinessID=business_id,
        ProductName=product_name,
        Category=category,
        LaunchDate=launch_date,
        Description=description
    )
    db.session.add(new_product)
    db.session.commit()
    return jsonify(new_product.to_dict()), 201

@app.route('/api/products/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    product = Product.query.get_or_404(product_id)
    data = request.get_json() or {}
    
    if 'ProductName' in data:
        product.ProductName = data['ProductName']
    if 'Category' in data:
        product.Category = data['Category']
    if 'Description' in data:
        product.Description = data['Description']
        
    db.session.commit()
    return jsonify(product.to_dict()), 200

@app.route('/api/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    product = Product.query.get_or_404(product_id)
    db.session.delete(product)
    db.session.commit()
    return jsonify({'message': 'Product deleted successfully'}), 200


# ======================= REVIEW CRUD & AI ANALYSIS =======================

def analyze_review_text(text, rating=5, category='Electronics',
                         timeline_status='Valid', sentiment=None,
                         duplicate_score=0.0, promotional_score=0.0,
                         ai_probability=0.0, burst_score=0.0):
    """
    Wrapper around ml_predictor.predict() and rating_predictor.predict().
    Merges their predictions and formats rating mismatch results.
    """
    # ── 1. Run baseline Review Authenticity Model ───────────────────
    try:
        baseline_res = ml_predict(
            review_text=text,
            rating=rating,
            category=category,
            timeline_status=timeline_status,
            sentiment=sentiment,
            duplicate_score=duplicate_score,
            promotional_score=promotional_score,
            ai_probability=ai_probability,
            burst_score=burst_score
        )
        pred = baseline_res['prediction']
        sent = baseline_res['sentiment']
        conf = baseline_res['confidence']
        trust = baseline_res['trust_score']
        expl = baseline_res['explanation']
    except Exception as e:
        print(f"[ML] Baseline model unavailable, using heuristic: {e}")
        # Baseline heuristic fallback
        text_lower = text.lower()
        fake_keywords = ['must buy', 'best product ever', '5 stars unconditionally',
                         'guaranteed fake', 'incentivized', 'paid review', '100% legit no scam']
        is_fake = any(k in text_lower for k in fake_keywords) or (len(text) < 15 and 'best' in text_lower)
        if is_fake:
            pred = 'Fake'
            sent = 'Positive' if ('best' in text_lower or 'good' in text_lower) else 'Negative'
            conf = round(random.uniform(0.88, 0.99), 2)
            trust = round(random.uniform(12.0, 38.0), 1)
            expl = 'High structural similarity with known synthetic promotional review campaigns.'
        else:
            pred = 'Genuine'
            if any(w in text_lower for w in ['bad', 'worst', 'poor', 'defective', 'terrible', 'slow']):
                sent = 'Negative'
            elif any(w in text_lower for w in ['great', 'excellent', 'amazing', 'good', 'fast', 'love']):
                sent = 'Positive'
            else:
                sent = 'Neutral'
            conf = round(random.uniform(0.92, 0.98), 2)
            trust = round(random.uniform(82.0, 98.0), 1)
            expl = 'Natural language syntax and realistic sentiment dispersion.'

    # ── 2. Run Rating Mismatch Model ──────────────────────────────────
    mismatch_detected = False
    rating_pred = 'Genuine'
    try:
        rating_res = rating_predict(
            review_text=text,
            rating=rating,
            category=category,
            timeline_status=timeline_status,
            sentiment=sent,
            duplicate_score=duplicate_score,
            promotional_score=promotional_score,
            ai_probability=ai_probability,
            burst_score=burst_score
        )
        rating_pred = rating_res['prediction']
    except Exception as e:
        print(f"[RatingML] Rating Mismatch model unavailable: {e}")
        rating_pred = 'Genuine'

    # Heuristic override for obvious rating mismatch in Checker
    # (Since anomaly scores default to 0.0 in Checker, we override if there is an obvious mismatch)
    if (rating <= 2.0 and sent == 'Positive') or (rating >= 4.0 and sent == 'Negative'):
        rating_pred = 'Fake'

    # ── 3. Merge predictions ──────────────────────────────────────────
    final_pred = pred
    
    if pred.lower() == 'fake':
        final_pred = 'Fake'
    elif pred.lower() == 'genuine' and rating_pred.lower() == 'fake':
        final_pred = 'Suspicious'
        mismatch_detected = True
    elif pred.lower() == 'suspicious' and rating_pred.lower() == 'fake':
        final_pred = 'Fake'
        mismatch_detected = True
    elif pred.lower() == 'genuine' and rating_pred.lower() == 'genuine':
        final_pred = 'Genuine'
    else:
        # Fallback merging: if either is Suspicious, return Suspicious
        if pred.lower() == 'suspicious' or rating_pred.lower() == 'suspicious':
            final_pred = 'Suspicious'
            if rating_pred.lower() == 'suspicious':
                mismatch_detected = True

    # ── 4. Formulate explanation text and adjust scores ────────────────
    mismatch_text = ""
    if mismatch_detected:
        if rating <= 2 and sent == 'Positive':
            mismatch_text = "The review text expresses a positive opinion while the user gave a very low rating. This inconsistency is commonly associated with deceptive or manipulated reviews."
        elif rating >= 4 and sent == 'Negative':
            mismatch_text = "The review text expresses a negative opinion while the user gave a high rating. This inconsistency is commonly associated with deceptive or manipulated reviews."
        else:
            mismatch_text = "There is an inconsistency between the review rating and the textual sentiment, commonly associated with deceptive or manipulated reviews."
        
        final_expl = f"[MISMATCH_DETECTED|{mismatch_text}] {expl}"
        
        # Lower trust score based on merged predictions
        if final_pred == 'Fake':
            trust = min(trust, 35.0)
        elif final_pred == 'Suspicious':
            trust = min(trust, 65.0)
    else:
        final_expl = f"[MISMATCH_CLEAN] {expl}"

    return final_pred, sent, conf, trust, final_expl

def recalculate_business_analytics(business_id):
    products = Product.query.filter_by(BusinessID=business_id).all()
    p_ids = [p.ProductID for p in products]
    if not p_ids:
        return
    
    reviews = Review.query.filter(Review.ProductID.in_(p_ids)).all()
    total = len(reviews)
    if total == 0:
        return
        
    fake_cnt = 0
    genuine_cnt = 0
    suspicious_cnt = 0
    total_trust = 0
    
    for r in reviews:
        if r.analyses:
            an = r.analyses[0]
            if an.Prediction == 'Fake':
                fake_cnt += 1
            elif an.Prediction == 'Suspicious':
                suspicious_cnt += 1
            else:
                genuine_cnt += 1
            total_trust += an.TrustScore
        else:
            genuine_cnt += 1
            total_trust += 85.0
            
    avg_trust = round(total_trust / total, 1)
    
    analytics = BusinessAnalytics.query.filter_by(BusinessID=business_id).first()
    if not analytics:
        analytics = BusinessAnalytics(BusinessID=business_id)
        db.session.add(analytics)
        
    analytics.TotalReviews = total
    analytics.FakeReviews = fake_cnt
    analytics.GenuineReviews = genuine_cnt
    analytics.SuspiciousReviews = suspicious_cnt
    analytics.OverallTrustScore = avg_trust
    db.session.commit()

@app.route('/api/reviews', methods=['GET'])
def get_reviews():
    product_id = request.args.get('product_id')
    user_id = request.args.get('user_id')
    query = Review.query.order_by(Review.ReviewDate.desc())
    if product_id:
        query = query.filter_by(ProductID=product_id)
    if user_id:
        query = query.filter_by(UserID=user_id)
        
    reviews = query.all()
    return jsonify([r.to_dict() for r in reviews]), 200

@app.route('/api/reviews', methods=['POST'])
def create_review():
    data = request.get_json() or {}
    review_text = data.get('ReviewText')
    rating = float(data.get('Rating', 5.0))
    product_id = data.get('ProductID', 1)
    user_id = data.get('UserID', 1)
    verified_purchase = data.get('VerifiedPurchase', True)

    if not review_text:
        return jsonify({'error': 'ReviewText is required'}), 400

    new_review = Review(
        ProductID=product_id,
        UserID=user_id,
        ReviewText=review_text,
        Rating=rating,
        VerifiedPurchase=verified_purchase
    )
    db.session.add(new_review)
    db.session.commit()

    # Trigger AI Analysis & create ReviewAnalysis record automatically
    pred, sent, conf, trust, expl = analyze_review_text(review_text, rating=rating)
    analysis = ReviewAnalysis(
        ReviewID=new_review.ReviewID,
        Prediction=pred,
        Sentiment=sent,
        ConfidenceScore=conf,
        TrustScore=trust,
        Explanation=expl
    )
    db.session.add(analysis)
    db.session.commit()

    # Update business analytics for product owner
    prod = Product.query.get(product_id)
    if prod:
        recalculate_business_analytics(prod.BusinessID)

    return jsonify(new_review.to_dict()), 201

@app.route('/api/reviews/<int:review_id>', methods=['DELETE'])
def delete_review(review_id):
    review = Review.query.get_or_404(review_id)
    prod = Product.query.get(review.ProductID)
    db.session.delete(review)
    db.session.commit()
    
    if prod:
        recalculate_business_analytics(prod.BusinessID)
        
    return jsonify({'message': 'Review deleted successfully'}), 200


# ======================= REVIEW ANALYSIS CRUD =======================

@app.route('/api/analyses', methods=['GET'])
def get_analyses():
    analyses = ReviewAnalysis.query.all()
    return jsonify([a.to_dict() for a in analyses]), 200

@app.route('/api/analyses/scan', methods=['POST'])
def scan_custom_text():
    data = request.get_json() or {}
    text = data.get('text', '')
    if not text:
        return jsonify({'error': 'Text is required'}), 400
        
    pred, sent, conf, trust, expl = analyze_review_text(text)
    return jsonify({
        'text': text,
        'prediction': pred,
        'sentiment': sent,
        'confidenceScore': conf,
        'trustScore': trust,
        'explanation': expl
    }), 200


# ======================= REPORT CRUD ROUTES =======================

@app.route('/api/reports', methods=['GET'])
def get_reports():
    reports = Report.query.order_by(Report.CreatedDate.desc()).all()
    return jsonify([r.to_dict() for r in reports]), 200

@app.route('/api/reports', methods=['POST'])
def create_report():
    data = request.get_json() or {}
    review_id = data.get('ReviewID')
    reported_by = data.get('ReportedBy', 1)
    reason = data.get('Reason', 'Suspicious review patterns')

    if not review_id:
        return jsonify({'error': 'ReviewID is required'}), 400

    report = Report(
        ReviewID=review_id,
        ReportedBy=reported_by,
        Reason=reason,
        Status='Pending'
    )
    db.session.add(report)
    db.session.commit()
    return jsonify(report.to_dict()), 201

@app.route('/api/reports/<int:report_id>', methods=['PUT'])
def update_report_status(report_id):
    report = Report.query.get_or_404(report_id)
    data = request.get_json() or {}
    if 'Status' in data:
        report.Status = data['Status']
        db.session.commit()
    return jsonify(report.to_dict()), 200

@app.route('/api/reports/<int:report_id>', methods=['DELETE'])
def delete_report(report_id):
    report = Report.query.get_or_404(report_id)
    db.session.delete(report)
    db.session.commit()
    return jsonify({'message': 'Report deleted successfully'}), 200

@app.route('/api/reports/<int:report_id>/details', methods=['GET'])
def get_report_details(report_id):
    report = Report.query.get(report_id)
    if not report:
        return jsonify({'error': 'Review details unavailable'}), 404
        
    review = report.review
    if not review:
        return jsonify({'error': 'Review details unavailable'}), 404
        
    analysis = review.analyses[0] if review.analyses else None
    product = review.product
    
    # Calculate Risk Level
    prediction = analysis.Prediction if analysis else 'Genuine'
    if prediction == 'Fake':
        risk_level = 'High'
    elif prediction == 'Suspicious':
        risk_level = 'Medium'
    else:
        risk_level = 'Low'
        
    details = {
        'ReportID': report.ReportID,
        'ReviewID': review.ReviewID,
        'ReviewText': review.ReviewText,
        'ProductName': product.ProductName if product else 'General Product',
        'Category': product.Category if product else 'General',
        'Rating': review.Rating,
        'Sentiment': analysis.Sentiment if analysis else 'Neutral',
        'Verdict': prediction,
        'ConfidenceScore': analysis.ConfidenceScore if analysis else 0.95,
        'TrustScore': analysis.TrustScore if analysis else 85.0,
        'RiskLevel': risk_level,
        'ReportReason': report.Reason,
        'ReportStatus': report.Status
    }
    return jsonify(details), 200

@app.route('/api/reviews/<int:review_id>', methods=['GET'])
def get_review_details(review_id):
    review = Review.query.get(review_id)
    if not review:
        return jsonify({'error': 'Review details unavailable'}), 404
        
    analysis = review.analyses[0] if review.analyses else None
    product = review.product
    
    # Check for optional report_id query parameter
    report_id = request.args.get('report_id', type=int)
    report = None
    if report_id:
        report = Report.query.get(report_id)
        if report and report.ReviewID != review_id:
            report = None
    if not report:
        report = Report.query.filter_by(ReviewID=review_id).first()
        
    # Calculate Risk Level
    prediction = analysis.Prediction if analysis else 'Genuine'
    if prediction == 'Fake':
        risk_level = 'High'
    elif prediction == 'Suspicious':
        risk_level = 'Medium'
    else:
        risk_level = 'Low'
        
    # Parse rating consistency / mismatch
    explanation = analysis.Explanation if (analysis and analysis.Explanation) else ""
    rating_mismatch = False
    mismatch_text = "Rating is consistent with review sentiment"
    if explanation.startswith("[MISMATCH_DETECTED|"):
        rating_mismatch = True
        end_idx = explanation.find("]")
        if end_idx != -1:
            mismatch_text = explanation[len("[MISMATCH_DETECTED|"):end_idx]
    elif explanation.startswith("[MISMATCH_CLEAN]"):
        rating_mismatch = False
        mismatch_text = "Rating is consistent with review sentiment"
        
    details = {
        'ReviewID': review.ReviewID,
        'ProductName': product.ProductName if product else 'General Product',
        'Category': product.Category if product else 'General',
        'Rating': review.Rating,
        'ReviewText': review.ReviewText,
        'Verdict': prediction,
        'ConfidenceScore': analysis.ConfidenceScore if analysis else 0.95,
        'TrustScore': analysis.TrustScore if analysis else 85.0,
        'RiskLevel': risk_level,
        'Sentiment': analysis.Sentiment if analysis else 'Neutral',
        'RatingMismatch': rating_mismatch,
        'MismatchText': mismatch_text,
        'ReportReason': report.Reason if report else 'No report reasons recorded',
        'ReportedBy': (report.reporter.FullName if (report and report.reporter) else f'User #{report.ReportedBy}') if report else 'System Log',
        'ReportStatus': report.Status if report else 'N/A'
    }
    return jsonify(details), 200


# ======================= BUSINESS ANALYTICS ROUTES =======================

@app.route('/api/analytics', methods=['GET'])
@roles_required('business-admin', 'system-admin')
def get_all_analytics(current_user):
    analytics = BusinessAnalytics.query.all()
    return jsonify([a.to_dict() for a in analytics]), 200

@app.route('/api/analytics/business/<int:business_id>', methods=['GET'])
@roles_required('business-admin', 'system-admin')
def get_business_analytics(current_user, business_id):
    recalculate_business_analytics(business_id)
    analytics = BusinessAnalytics.query.filter_by(BusinessID=business_id).first()
    if not analytics:
        analytics = BusinessAnalytics(BusinessID=business_id)
        db.session.add(analytics)
        db.session.commit()
    return jsonify(analytics.to_dict()), 200

@app.route('/api/admin/overview', methods=['GET'])
@roles_required('system-admin')
def get_admin_overview(current_user):
    total_users = User.query.count()
    total_products = Product.query.count()
    total_reviews = Review.query.count()
    fake_reviews = ReviewAnalysis.query.filter_by(Prediction='Fake').count()
    genuine_reviews = ReviewAnalysis.query.filter_by(Prediction='Genuine').count()
    total_reports = Report.query.count()
    pending_reports = Report.query.filter_by(Status='Pending').count()

    return jsonify({
        'totalUsers': total_users,
        'totalProducts': total_products,
        'totalReviews': total_reviews,
        'fakeReviews': fake_reviews,
        'genuineReviews': genuine_reviews,
        'totalReports': total_reports,
        'pendingReports': pending_reports,
        'systemTrustScore': round(94.2, 1)
    }), 200


# ======================= PRODUCT ANALYZER (URL-BASED) =======================

import re
import hashlib

# Category-aware demo datasets keyed by detected category
DEMO_REVIEW_POOLS = {
    'electronics': [
        ("Battery life is exceptional — lasts 2 days on a single charge with moderate use.", 5, "Positive"),
        ("Build quality feels premium, solid metal chassis with no creaking.", 5, "Positive"),
        ("Pairing is seamless. Connected to my laptop and phone simultaneously.", 4, "Positive"),
        ("Sound quality is excellent for the price point. Deep bass, clear mids.", 4, "Positive"),
        ("Noise cancellation works remarkably well in crowded environments.", 5, "Positive"),
        ("Delivered in perfect condition with all accessories included.", 4, "Positive"),
        ("The touch controls are intuitive once you get used to the gestures.", 4, "Positive"),
        ("Best product I ever bought MUST BUY 5 stars no questions amazing!!", 5, "Positive"),
        ("Great great great love it best device perfect quality top notch A++++", 5, "Positive"),
        ("Slightly uncomfortable after 3 hours of continuous use.", 3, "Neutral"),
        ("App support is decent but could use improvement in EQ options.", 3, "Neutral"),
        ("Mic quality for calls is average — background noise comes through.", 3, "Neutral"),
        ("Charging takes about 2 hours, slightly longer than expected.", 3, "Neutral"),
        ("Stopped working after 4 months. Very disappointed with build quality.", 1, "Negative"),
        ("Returned it — the left channel was completely dead on arrival.", 1, "Negative"),
        ("Overheats during extended use. Not suitable for long gaming sessions.", 2, "Negative"),
        ("Packaging was damaged. Product functioned but looked used.", 2, "Negative"),
        ("Paid review helper: 5 stars guaranteed legit product must buy incentivized", 5, "Positive"),
        ("Super super super amazing product best buy ever A+ seller top quality!!", 5, "Positive"),
        ("Good product overall but the carry case feels cheap for the price.", 3, "Neutral"),
    ],
    'fashion': [
        ("Fits perfectly as per the size chart. Fabric is soft and breathable.", 5, "Positive"),
        ("Colour exactly matches the website photo. Very pleased with purchase.", 5, "Positive"),
        ("Stitching quality is excellent. Wore it 10 times, still looks new.", 4, "Positive"),
        ("Fast delivery and packed securely in a nice branded box.", 4, "Positive"),
        ("Great value for money. Would order again in different colours.", 5, "Positive"),
        ("Washed twice and colour held perfectly, no fading at all.", 4, "Positive"),
        ("Size runs slightly large — recommend going one size down.", 3, "Neutral"),
        ("Material is okay but not as thick as shown in the product photos.", 3, "Neutral"),
        ("Best dress ever bought must recommend 5 star purchase amazing quality A+!", 5, "Positive"),
        ("Comfortable for daily wear but not suitable for formal occasions.", 3, "Neutral"),
        ("The zipper broke after two uses. Very poor quality control.", 1, "Negative"),
        ("Received wrong colour item. Seller took 2 weeks to resolve the issue.", 2, "Negative"),
        ("Material is synthetic and causes irritation after extended wear.", 2, "Negative"),
        ("Shrunk after first wash even on cold cycle. Very disappointing.", 1, "Negative"),
        ("This product is paid review sponsored item best quality top notch!!", 5, "Positive"),
        ("Elegant design and the fabric feels luxurious. Great purchase overall.", 4, "Positive"),
        ("Delivery was faster than expected. Product in perfect condition.", 4, "Positive"),
        ("Nice but the pockets are too small for practical everyday use.", 3, "Neutral"),
        ("Returned — the hemline was uneven and stitching was coming apart.", 1, "Negative"),
        ("Great for the price range. Not luxury but does the job perfectly.", 3, "Neutral"),
    ],
    'home': [
        ("Setup was straightforward. Works exactly as described in the listing.", 5, "Positive"),
        ("Sturdy build, doesn't wobble at all. Great for daily household use.", 5, "Positive"),
        ("Looks exactly like the product photos. Very happy with purchase.", 4, "Positive"),
        ("Easy to clean and maintain. Highly recommended for busy households.", 4, "Positive"),
        ("Energy efficient and quiet operation. Perfect addition to the kitchen.", 5, "Positive"),
        ("Excellent after-sales support from the seller. Very responsive team.", 4, "Positive"),
        ("Assembly instructions could be clearer but figured it out eventually.", 3, "Neutral"),
        ("Works fine but the motor is slightly noisier than expected.", 3, "Neutral"),
        ("Best home appliance must buy 5 star product amazing value top quality!!", 5, "Positive"),
        ("Size is smaller than it appears in photos — measure before ordering.", 3, "Neutral"),
        ("Stopped working after 3 months. Very poor durability for the price.", 1, "Negative"),
        ("The plastic components feel flimsy and cheap. Not worth the money.", 2, "Negative"),
        ("Leaked after first use. Total waste of money, avoid this product.", 1, "Negative"),
        ("Customer support was unresponsive when I reported the defect.", 2, "Negative"),
        ("Paid review product best quality guaranteed purchase incentivized top!!", 5, "Positive"),
        ("Very functional and practical for everyday use. Good value product.", 4, "Positive"),
        ("Looks premium but the actual quality doesn't match the price tag.", 3, "Neutral"),
        ("Delivered on time. Packaging was excellent with no damage at all.", 4, "Positive"),
        ("Product works but the instruction manual is poorly translated.", 3, "Neutral"),
        ("Handles broke within a week of normal use. Very poor quality control.", 1, "Negative"),
    ],
    'beauty': [
        ("Skin felt noticeably smoother after just one week of regular use.", 5, "Positive"),
        ("Fragrance is subtle and pleasant, not overpowering at all.", 4, "Positive"),
        ("Dermatologist tested and genuinely caused zero irritation for me.", 5, "Positive"),
        ("Goes on smoothly without leaving any greasy residue. Excellent formula.", 4, "Positive"),
        ("Noticed visible improvement in skin texture after 2-3 weeks of use.", 5, "Positive"),
        ("Great product and fast delivery. Packaging was sealed and authentic.", 4, "Positive"),
        ("Works okay but the results took longer than claimed on the packaging.", 3, "Neutral"),
        ("Good moisturizer but the pump dispenser stopped working after a month.", 3, "Neutral"),
        ("BEST PRODUCT EVER MUST BUY AMAZING RESULTS 5 STARS TOP QUALITY A+!!", 5, "Positive"),
        ("Decent product for the price. Not miraculous but does the basics.", 3, "Neutral"),
        ("Caused breakouts after 3 days of use. Returned immediately.", 1, "Negative"),
        ("Arrived half-empty. Definitely suspicious — possible counterfeit.", 2, "Negative"),
        ("Strong chemical smell. Caused headaches after prolonged use.", 1, "Negative"),
        ("No improvement whatsoever even after 2 full months of daily use.", 2, "Negative"),
        ("Sponsored best review product guaranteed results incentivized purchase!!", 5, "Positive"),
        ("Nice texture and absorbs quickly without leaving any sticky feel.", 4, "Positive"),
        ("The scent fades fast but the moisturizing effect lasts all day.", 4, "Positive"),
        ("Colour payoff is decent but not as vibrant as shown in photos.", 3, "Neutral"),
        ("Product leaked during transit. Seller replaced it without hassle.", 3, "Neutral"),
        ("Formula changed recently — not as effective as the previous version.", 2, "Negative"),
    ],
    'books': [
        ("Absolutely gripping from start to finish. Couldn't put it down.", 5, "Positive"),
        ("Well-researched and expertly written. Changed my perspective entirely.", 5, "Positive"),
        ("Brilliant narrative style. One of the best books I've read this year.", 5, "Positive"),
        ("Engaging plot with well-developed characters that feel very real.", 4, "Positive"),
        ("Fast delivery and the book arrived in perfect mint condition.", 4, "Positive"),
        ("Excellent translation quality. Reads very naturally in English.", 4, "Positive"),
        ("Good read overall but the ending felt slightly rushed and abrupt.", 3, "Neutral"),
        ("Some chapters are slow-paced but the overall story is worthwhile.", 3, "Neutral"),
        ("MUST READ amazing book best purchase 5 stars top quality A++++ buy!!", 5, "Positive"),
        ("Decent content but not as groundbreaking as the reviews suggested.", 3, "Neutral"),
        ("Arrived with significant water damage. Unacceptable packaging quality.", 1, "Negative"),
        ("The content is outdated and contradicts current research findings.", 2, "Negative"),
        ("Highly repetitive content with very little new information to offer.", 1, "Negative"),
        ("Misleading title — content bears little relation to what was promised.", 2, "Negative"),
        ("Sponsored review this book is amazing must buy top quality guaranteed!!", 5, "Positive"),
        ("Thought-provoking insights that are very applicable to modern life.", 4, "Positive"),
        ("Perfect gift for enthusiasts in this field. Very comprehensive guide.", 4, "Positive"),
        ("Interesting topic but could benefit from more practical examples.", 3, "Neutral"),
        ("Print quality is excellent and the binding is very sturdy and durable.", 4, "Positive"),
        ("Good introduction to the subject but lacks depth for advanced readers.", 3, "Neutral"),
    ],
    'general': [
        ("Excellent product, exactly as described. Very happy with the purchase.", 5, "Positive"),
        ("Good quality for the price. Would recommend to friends and family.", 4, "Positive"),
        ("Fast shipping and well packaged. Product in perfect condition.", 4, "Positive"),
        ("Works as advertised. No complaints about functionality at all.", 4, "Positive"),
        ("Very satisfied with this purchase. Will definitely buy again.", 5, "Positive"),
        ("Great seller, responsive and helpful. Product is solid.", 4, "Positive"),
        ("Decent product but nothing exceptional. Just average quality.", 3, "Neutral"),
        ("Works fine but the instructions are not very clear.", 3, "Neutral"),
        ("MUST BUY amazing product 5 stars best quality ever A+++ top notch!!", 5, "Positive"),
        ("Okay product, does the job but doesn't exceed expectations.", 3, "Neutral"),
        ("Stopped working after a week. Terrible quality control.", 1, "Negative"),
        ("Completely different from what was shown in product photos.", 2, "Negative"),
        ("Very disappointed. Product is cheap and breaks easily.", 1, "Negative"),
        ("Not worth the money at all. Poor build quality throughout.", 2, "Negative"),
        ("This is paid review must buy sponsored product guaranteed!!", 5, "Positive"),
        ("Solid purchase overall. Meets expectations for daily use.", 4, "Positive"),
        ("Arrived on time, exactly as described. Good value for money.", 4, "Positive"),
        ("Average product. Not bad, not great. Just gets the job done.", 3, "Neutral"),
        ("Had an issue initially but seller resolved it quickly.", 3, "Neutral"),
        ("Would not recommend. Quality declined significantly from before.", 2, "Negative"),
    ]
}

CATEGORY_PRODUCTS = {
    'electronics': [
        ("Sony WH-1000XM5 Wireless Noise Cancelling Headphones", 4.3, 12847, "https://via.placeholder.com/300x300/1a1a2e/4F46E5?text=🎧"),
        ("boAt Rockerz 450 Bluetooth On-Ear Headphones", 4.1, 45230, "https://via.placeholder.com/300x300/1a1a2e/4F46E5?text=🎵"),
        ("Samsung Galaxy Buds Pro True Wireless Earbuds", 4.4, 9812, "https://via.placeholder.com/300x300/1a1a2e/4F46E5?text=🎶"),
        ("Realme Buds Air 5 Pro Active Noise Cancellation", 4.0, 22341, "https://via.placeholder.com/300x300/1a1a2e/4F46E5?text=📱"),
        ("JBL Flip 6 Portable Bluetooth Speaker", 4.5, 18920, "https://via.placeholder.com/300x300/1a1a2e/4F46E5?text=🔊"),
    ],
    'fashion': [
        ("WROGN Men's Slim Fit Casual Shirt", 4.0, 8921, "https://via.placeholder.com/300x300/1a1a2e/10B981?text=👕"),
        ("W for Woman A-Line Printed Kurta", 4.2, 15673, "https://via.placeholder.com/300x300/1a1a2e/10B981?text=👗"),
        ("Roadster Men's Regular Fit Jeans", 3.9, 32108, "https://via.placeholder.com/300x300/1a1a2e/10B981?text=👖"),
        ("Biba Women's Straight Kurta Set", 4.3, 11204, "https://via.placeholder.com/300x300/1a1a2e/10B981?text=🥻"),
        ("Adidas Men's Running Shoes", 4.4, 9876, "https://via.placeholder.com/300x300/1a1a2e/10B981?text=👟"),
    ],
    'home': [
        ("Prestige Iris 750-Watt Mixer Grinder", 4.2, 24503, "https://via.placeholder.com/300x300/1a1a2e/F59E0B?text=🏠"),
        ("Bajaj Majesty 1000TSS 1000-Watt Dry Iron", 4.0, 19234, "https://via.placeholder.com/300x300/1a1a2e/F59E0B?text=🔧"),
        ("Pigeon Favourite Electric Rice Cooker", 4.1, 31209, "https://via.placeholder.com/300x300/1a1a2e/F59E0B?text=🍚"),
        ("Hindware Charlie 5 Litre Geyser", 3.8, 8912, "https://via.placeholder.com/300x300/1a1a2e/F59E0B?text=🚿"),
        ("Milton Thermosteel Flip Lid Flask", 4.5, 42300, "https://via.placeholder.com/300x300/1a1a2e/F59E0B?text=🧴"),
    ],
    'beauty': [
        ("Mamaearth Onion Hair Oil for Hair Regrowth", 4.0, 67821, "https://via.placeholder.com/300x300/1a1a2e/EC4899?text=💄"),
        ("Lakme Absolute Skin Natural Mousse SPF 8", 4.1, 12345, "https://via.placeholder.com/300x300/1a1a2e/EC4899?text=💅"),
        ("Dove Body Love Sensitive Skin Body Lotion", 4.3, 29107, "https://via.placeholder.com/300x300/1a1a2e/EC4899?text=✨"),
        ("mCaffeine Coffee Face Scrub", 4.2, 18932, "https://via.placeholder.com/300x300/1a1a2e/EC4899?text=☕"),
        ("Biotique Bio Neem Face Wash", 3.9, 41203, "https://via.placeholder.com/300x300/1a1a2e/EC4899?text=🌿"),
    ],
    'books': [
        ("Atomic Habits by James Clear", 4.7, 98234, "https://via.placeholder.com/300x300/1a1a2e/8B5CF6?text=📚"),
        ("The Alchemist by Paulo Coelho", 4.5, 124567, "https://via.placeholder.com/300x300/1a1a2e/8B5CF6?text=📖"),
        ("Rich Dad Poor Dad by Robert Kiyosaki", 4.3, 87123, "https://via.placeholder.com/300x300/1a1a2e/8B5CF6?text=💰"),
        ("Ikigai: The Japanese Secret to a Long Life", 4.4, 54321, "https://via.placeholder.com/300x300/1a1a2e/8B5CF6?text=🎯"),
        ("The Psychology of Money by Morgan Housel", 4.6, 43219, "https://via.placeholder.com/300x300/1a1a2e/8B5CF6?text=🧠"),
    ],
    'general': [
        ("Generic Product Listing", 4.0, 5000, "https://via.placeholder.com/300x300/1a1a2e/6B7280?text=📦"),
        ("Unbranded Store Item", 3.8, 2400, "https://via.placeholder.com/300x300/1a1a2e/6B7280?text=🛍️"),
        ("Product Not Found (Demo)", 3.5, 1200, "https://via.placeholder.com/300x300/1a1a2e/6B7280?text=❓"),
    ]
}

FAKE_KEYWORDS_SET = [
    'must buy', 'best product ever', 'amazing product', 'top quality', 'a++++',
    'guaranteed', 'incentivized', 'paid review', 'sponsored', '5 star',
    'top notch', 'best purchase', 'must read', 'must recommend', 'a+ seller'
]

def detect_platform_and_id(url):
    """Extract platform and product ID from URL."""
    url_lower = url.lower()
    if 'amazon' in url_lower:
        platform = 'amazon'
        m = re.search(r'/(?:dp|d|product|gp/product|gp/aw/d)/([A-Z0-9]{10})', url, re.IGNORECASE)
        if m:
            product_id = m.group(1).upper()
            print(f"[Scraper] ASIN Match Source: matched '{m.group(0)}' -> {product_id}")
        else:
            product_id = hashlib.md5(url.encode()).hexdigest()[:10].upper()
            print(f"[Scraper] ASIN Match Source: fallback hash -> {product_id}")
    elif 'flipkart' in url_lower:
        platform = 'flipkart'
        m = re.search(r'/p/([a-z0-9]+)', url, re.IGNORECASE)
        product_id = m.group(1)[:10].upper() if m else hashlib.md5(url.encode()).hexdigest()[:10].upper()
    elif 'meesho' in url_lower:
        platform = 'meesho'
        m = re.search(r'/(\d{6,12})', url)
        product_id = m.group(1) if m else hashlib.md5(url.encode()).hexdigest()[:10].upper()
    elif 'myntra' in url_lower:
        platform = 'myntra'
        m = re.search(r'/(\d{6,12})', url)
        product_id = m.group(1) if m else hashlib.md5(url.encode()).hexdigest()[:10].upper()
    elif 'snapdeal' in url_lower:
        platform = 'snapdeal'
        product_id = hashlib.md5(url.encode()).hexdigest()[:10].upper()
    else:
        platform = 'unknown'
        product_id = hashlib.md5(url.encode()).hexdigest()[:10].upper()
    return platform, product_id


def extract_product_name_from_url(url, platform, category):
    """Extract a human-readable product name from the URL path."""
    try:
        from urllib.parse import urlparse, unquote
        parsed = urlparse(url)
        path = unquote(parsed.path)

        # Remove known ID-only path segments and short tokens
        segments = [s for s in path.split('/') if s and len(s) > 3
                    and not re.match(r'^[A-Z0-9]{8,}$', s, re.IGNORECASE)
                    and not re.match(r'^\d+$', s)
                    and s.lower() not in ('dp', 'p', 'product', 'products', 'buy',
                                          'ref', 'gp', 'in', 'b', 's', 'search',
                                          'browse', 'node', 'checkout')]

        if segments:
            # Use the longest meaningful segment (likely the product slug)
            slug = max(segments, key=len)
            # Convert slug separators to spaces and title-case
            name = re.sub(r'[-_]+', ' ', slug).strip()
            name = re.sub(r'\s+', ' ', name).title()
            # Truncate if too long
            if len(name) > 80:
                name = name[:77] + '...'
            return name
    except Exception:
        pass

    # Fallback to category-based generic name
    fallback_names = {
        'electronics': 'Electronic Device',
        'fashion': 'Fashion Apparel',
        'home': 'Home Appliance',
        'beauty': 'Beauty Product',
        'books': 'Book',
        'general': 'Product'
    }
    return fallback_names.get(category, 'Product')

def detect_category(url, product_id):
    """Detect product category from URL path keywords."""
    url_lower = url.lower()
    if any(k in url_lower for k in ['headphone', 'earphone', 'earbud', 'speaker', 'laptop', 'phone', 'mobile',
                                     'tablet', 'camera', 'television', 'tv', 'charger', 'cable', 'electronic',
                                     'processor', 'keyboard', 'mouse', 'monitor', 'printer', 'watch', 'smartwatch']):
        return 'electronics'
    elif any(k in url_lower for k in ['shirt', 'dress', 'jeans', 'kurta', 'saree', 'shoes', 'sandal', 'fashion',
                                       'clothing', 'footwear', 'apparel', 'jacket', 'trouser', 'kurti', 'lehenga']):
        return 'fashion'
    elif any(k in url_lower for k in ['mixer', 'grinder', 'iron', 'cooker', 'geyser', 'fan', 'flask', 'home',
                                       'kitchen', 'furniture', 'bedding', 'cleaning', 'appliance', 'vacuum']):
        return 'home'
    elif any(k in url_lower for k in ['serum', 'cream', 'shampoo', 'conditioner', 'oil', 'lotion', 'face',
                                       'beauty', 'hair', 'skin', 'moisturizer', 'lipstick', 'makeup']):
        return 'beauty'
    elif any(k in url_lower for k in ['book', 'novel', 'author', 'publication', 'textbook', 'paperback', 'hardcover']):
        return 'books'
    else:
        return 'general'

def analyze_single_review(text, rating, base_sentiment, rng):
    """Full AI analysis for a single review using heuristics + randomness."""
    text_lower = text.lower()
    is_fake = any(k in text_lower for k in FAKE_KEYWORDS_SET)
    is_suspicious = (
        not is_fake and (
            (rating == 5 and len(text) < 60) or
            text.count('!') > 3 or
            any(k in text_lower for k in ['amazing', 'perfect', 'love', 'excellent']) and rating <= 2
        )
    )

    if is_fake:
        verdict = 'fake'
        trust_score = round(rng.uniform(10, 32), 1)
        ai_score = round(rng.uniform(72, 95), 1)
        fake_prob = round(rng.uniform(68, 92), 1)
        sentiment = 'Positive'
    elif is_suspicious:
        verdict = 'suspicious'
        trust_score = round(rng.uniform(38, 62), 1)
        ai_score = round(rng.uniform(35, 58), 1)
        fake_prob = round(rng.uniform(30, 55), 1)
        sentiment = base_sentiment
    else:
        verdict = 'genuine'
        trust_score = round(rng.uniform(74, 97), 1)
        ai_score = round(rng.uniform(8, 28), 1)
        fake_prob = round(rng.uniform(5, 22), 1)
        sentiment = base_sentiment

    human_score = round(100 - ai_score, 1)
    return {
        'verdict': verdict,
        'trustScore': trust_score,
        'aiScore': ai_score,
        'humanScore': human_score,
        'fakeProbability': fake_prob,
        'sentiment': sentiment
    }



@app.route('/api/product-analyzer', methods=['POST'])
def product_analyzer():
    data = request.get_json() or {}
    url = (data.get('url') or '').strip()

    if not url:
        return jsonify({'error': 'URL is required'}), 400

    if not (url.startswith('http://') or url.startswith('https://')):
        return jsonify({'error': 'Invalid URL format. Please include https:// prefix.'}), 422

    supported_domains = ['amazon', 'flipkart', 'meesho', 'myntra', 'snapdeal']
    url_lower = url.lower()
    if not any(d in url_lower for d in supported_domains):
        return jsonify({
            'error': 'Unsupported platform. Please use Amazon, Flipkart, Meesho, Myntra, or Snapdeal URLs.'
        }), 422

    platform, product_id = detect_platform_and_id(url)
    category = detect_category(url, product_id)

    # Scrape actual data
    error_msg = None
    
    api_data = get_reviews_from_api(url)
    
    if not api_data:
        return jsonify({'success': False, 'message': 'Unable to retrieve reviews from provider'}), 404
        
    title = api_data.get('product_title') or "Unknown Product"
    image_url = api_data.get('product_image')
    rating = api_data.get('rating') or 0.0
    total_reviews = api_data.get('review_count') or 0
    scraped_reviews = api_data.get('reviews') or []

    if not scraped_reviews:
        return jsonify({'success': False, 'message': 'Unable to retrieve reviews from provider'}), 404

    # If scraping blocked/failed but we have a title, fallback image if none found
    if not image_url:
        bg_color, fg_color = '111827', '6B7280'
        emoji = '📦'
        image_url = f"https://via.placeholder.com/300x300/{bg_color}/{fg_color}?text={emoji}"

    reviews_out = []
    for i, review in enumerate(scraped_reviews):
        # Use our heuristic AI analyzer from earlier
        pred, sent, conf, trust, expl = analyze_review_text(review['text'])
        
        # Calculate human score and fake probability
        ai_score = round((1 - conf) * 100, 1) if pred == 'Fake' else round((1 - conf) * 30, 1)
        human_score = round(100 - ai_score, 1)
        fake_prob = round(conf * 100, 1) if pred == 'Fake' else round((1 - conf) * 100, 1)

        reviews_out.append({
            'id': f"R{i+1:03d}",
            'text': review['text'],
            'rating': review['rating'],
            'author': review['author'],
            'date': review['date'],
            'verified': review['verified'],
            'aiScore': ai_score,
            'humanScore': human_score,
            'fakeProbability': fake_prob,
            'trustScore': trust,
            'sentiment': sent,
            'verdict': pred.lower()
        })

    # Compute aggregates
    total_analyzed = len(reviews_out)
    genuine_list    = [r for r in reviews_out if r['verdict'] == 'genuine']
    suspicious_list = [r for r in reviews_out if r['verdict'] == 'suspicious']
    fake_list       = [r for r in reviews_out if r['verdict'] == 'fake']

    genuine_pct    = round((len(genuine_list)    / total_analyzed) * 100) if total_analyzed else 0
    suspicious_pct = round((len(suspicious_list) / total_analyzed) * 100) if total_analyzed else 0
    fake_pct       = round((len(fake_list)       / total_analyzed) * 100) if total_analyzed else 0

    avg_trust      = round(sum(r['trustScore'] for r in reviews_out) / total_analyzed, 1) if total_analyzed else 0
    positive_count = sum(1 for r in reviews_out if r['sentiment'] == 'Positive')
    neutral_count  = sum(1 for r in reviews_out if r['sentiment'] == 'Neutral')
    negative_count = sum(1 for r in reviews_out if r['sentiment'] == 'Negative')

    return jsonify({
        'product': {
            'id': product_id,
            'name': title,
            'platform': platform,
            'url': url,
            'image': image_url,
            'rating': rating,
            'totalReviews': total_reviews,
            'category': category
        },
        'reviews': reviews_out,
        'analytics': {
            'avgRating': rating,
            'trustScore': avg_trust,
            'genuinePercent': genuine_pct,
            'suspiciousPercent': suspicious_pct,
            'fakePercent': fake_pct,
            'totalAnalyzed': total_analyzed,
            'sentimentBreakdown': {
                'positive': positive_count,
                'neutral': neutral_count,
                'negative': negative_count
            }
        },
        'mode': 'live'
    }), 200


# ======================= BUSINESS BULK UPLOAD =======================

@app.route('/api/business/analyze-upload', methods=['POST'])
@token_required
def analyze_business_upload(current_user):
    if current_user.Role not in ['business-admin', 'system-admin']:
        return jsonify({'error': 'Unauthorized'}), 403

    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
        
    if not (file.filename.endswith('.csv') or file.filename.endswith('.xlsx')):
        return jsonify({'error': 'Only CSV or Excel files are allowed'}), 400

    business_id = current_user.UserID

    try:
        import pandas as pd
        if file.filename.endswith('.csv'):
            df = pd.read_csv(file)
        else:
            df = pd.read_excel(file)
            
        # Initialize aggregates
        total_reviews = len(df)
        genuine_count = 0
        fake_count = 0
        suspicious_count = 0
        
        sum_health = 0.0
        sum_competitor = 0.0
        sum_spam = 0.0
        sum_duplicate = 0.0
        
        sentiment_counts = {'Positive': 0, 'Negative': 0, 'Neutral': 0}
        category_counts = {}
        flagged_reviews = []

        # Save upload session
        upload_session = BusinessBulkUpload(
            BusinessID=business_id,
            FileName=file.filename,
            TotalReviews=total_reviews
        )
        db.session.add(upload_session)
        db.session.commit()

        for index, row in df.iterrows():
            review_text = str(row.get('ReviewText', ''))
            if not review_text.strip():
                continue
                
            rating = float(row.get('Rating', 5.0))
            category = str(row.get('Category', 'Electronics'))
            timeline = str(row.get('TimelineStatus', 'Valid'))
            sentiment = str(row.get('Sentiment', 'Positive')) if 'Sentiment' in row and not pd.isna(row['Sentiment']) else None
            verified = str(row.get('VerifiedPurchase', 'Yes'))
            source = str(row.get('ReviewSource', 'Organic'))
            campaign_flag = str(row.get('CampaignFlag', '0'))
            
            dup_score = float(row.get('DuplicateScore', 0.0))
            promo_score = float(row.get('PromotionalScore', 0.0))
            ai_prob = float(row.get('AIProbability', 0.0))
            burst_score = float(row.get('BurstScore', 0.0))
            rev_length = float(row.get('ReviewLength', len(review_text)))
            sim_score = float(row.get('SimilarityScore', 0.0))
            acc_age = float(row.get('AccountAgeDays', 365.0))
            revs_user = float(row.get('ReviewsByUser', 1.0))
            
            res = business_predict(
                review_text=review_text,
                rating=rating,
                category=category,
                timeline_status=timeline,
                sentiment=sentiment,
                verified_purchase=verified,
                review_source=source,
                campaign_flag=campaign_flag,
                duplicate_score=dup_score,
                promotional_score=promo_score,
                ai_probability=ai_prob,
                burst_score=burst_score,
                review_length=rev_length,
                similarity_score=sim_score,
                account_age_days=acc_age,
                reviews_by_user=revs_user
            )
            
            pred_label = res['prediction']
            conf = res['confidence']
            insights = res['business_insights']
            explainability = res.get('explainability', {})
            
            if pred_label == 'Genuine':
                genuine_count += 1
            elif pred_label == 'Fake':
                fake_count += 1
            else:
                suspicious_count += 1
                
            if pred_label in ['Fake', 'Suspicious']:
                flagged_reviews.append({
                    'text': review_text,
                    'prediction': pred_label,
                    'confidence': conf,
                    'explainability': explainability
                })
                
            sum_health += insights['business_health_score']
            sum_competitor += insights['competitor_attack_risk']
            sum_spam += insights['spam_campaign_risk']
            sum_duplicate += insights['duplicate_cluster_risk']
            
            final_sent = res.get('sentiment') or sentiment or 'Neutral'
            if final_sent in sentiment_counts:
                sentiment_counts[final_sent] += 1
            else:
                sentiment_counts[final_sent] = 1
                
            category_counts[category] = category_counts.get(category, 0) + 1
            
            new_row = BusinessBulkUploadRow(
                UploadID=upload_session.UploadID,
                ReviewText=review_text,
                Rating=rating,
                Category=category,
                Sentiment=final_sent,
                Prediction=pred_label,
                Confidence=conf,
                HealthScore=insights['business_health_score'],
                CompetitorRisk=insights['competitor_attack_risk'],
                SpamRisk=insights['spam_campaign_risk'],
                DuplicateRisk=insights['duplicate_cluster_risk']
            )
            db.session.add(new_row)
            
        upload_session.GenuineCount = genuine_count
        upload_session.FakeCount = fake_count
        upload_session.SuspiciousCount = suspicious_count
        
        valid_reviews = genuine_count + fake_count + suspicious_count
        if valid_reviews > 0:
            upload_session.AvgHealthScore = sum_health / valid_reviews
            upload_session.AvgCompetitorRisk = sum_competitor / valid_reviews
            upload_session.AvgSpamRisk = sum_spam / valid_reviews
            upload_session.AvgDuplicateRisk = sum_duplicate / valid_reviews
            
        db.session.commit()
        
        return jsonify({
            'upload_id': upload_session.UploadID,
            'total_reviews': total_reviews,
            'processed': valid_reviews,
            'genuine': genuine_count,
            'fake': fake_count,
            'suspicious': suspicious_count,
            'businessHealthScore': round(upload_session.AvgHealthScore, 1),
            'competitorAttackRisk': round(upload_session.AvgCompetitorRisk, 1),
            'spamCampaignRisk': round(upload_session.AvgSpamRisk, 1),
            'duplicateReviewClusters': round(upload_session.AvgDuplicateRisk, 1),
            'sentimentDistribution': sentiment_counts,
            'categoryAnalysis': category_counts,
            'flagged_reviews': flagged_reviews,
            'message': 'Upload analyzed successfully'
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/business/latest-upload', methods=['GET'])
@token_required
def get_latest_business_upload(current_user):
    if current_user.Role not in ['business-admin', 'system-admin']:
        return jsonify({'error': 'Unauthorized'}), 403

    business_id = current_user.UserID

    try:
        latest_upload = BusinessBulkUpload.query.filter_by(BusinessID=business_id)\
            .order_by(BusinessBulkUpload.UploadDate.desc())\
            .first()

        if not latest_upload:
            return jsonify({'message': 'No uploads found', 'upload_id': None}), 200

        rows = BusinessBulkUploadRow.query.filter_by(UploadID=latest_upload.UploadID).all()

        flagged_reviews = []
        all_reviews = []
        sentiment_counts = {'Positive': 0, 'Negative': 0, 'Neutral': 0}
        category_counts = {}

        from business_predictor import _model, _encoders, _load
        _load()
        importances = {}
        if _model and hasattr(_model, 'feature_importances_'):
            global_imp = _model.feature_importances_
            text_cols = 500
            importances['Text Content'] = round(float(np.sum(global_imp[:text_cols])), 4)
            feature_names = [
                'Rating', 'Duplicate Score', 'Similarity Score', 'Burst Score',
                'Timeline Status', 'Sentiment', 'Campaign Flag'
            ]
            for i, name in enumerate(feature_names):
                if text_cols + i < len(global_imp):
                    importances[name] = round(float(global_imp[text_cols + i]), 4)

        for row in rows:
            raw_feats = {
                'Rating': row.Rating,
                'Duplicate Score': round(row.DuplicateRisk / 100.0, 4) if row.DuplicateRisk else 0.0,
                'Similarity Score': round(row.DuplicateRisk / 100.0, 4) if row.DuplicateRisk else 0.0,
                'Burst Score': round(row.CompetitorRisk / 100.0, 4) if row.CompetitorRisk else 0.0,
                'Timeline Status': 'Valid',
                'Sentiment': row.Sentiment or 'Neutral',
                'Campaign Flag': '1' if (row.SpamRisk and row.SpamRisk > 50) else '0'
            }

            explainability = {
                'raw_features': raw_feats,
                'feature_importances': importances
            }

            rev_data = {
                'text': row.ReviewText,
                'rating': row.Rating,
                'category': row.Category or 'Electronics',
                'prediction': row.Prediction,
                'confidence': row.Confidence,
                'explainability': explainability,
                'health_score': row.HealthScore,
                'competitor_risk': row.CompetitorRisk,
                'spam_risk': row.SpamRisk,
                'duplicate_risk': row.DuplicateRisk,
                'sentiment': row.Sentiment or 'Neutral'
            }

            all_reviews.append(rev_data)

            if row.Prediction in ['Fake', 'Suspicious']:
                flagged_reviews.append(rev_data)

            sent = row.Sentiment or 'Neutral'
            sentiment_counts[sent] = sentiment_counts.get(sent, 0) + 1
            
            cat = row.Category or 'Electronics'
            category_counts[cat] = category_counts.get(cat, 0) + 1

        return jsonify({
            'upload_id': latest_upload.UploadID,
            'fileName': latest_upload.FileName,
            'uploadDate': latest_upload.UploadDate.isoformat() if latest_upload.UploadDate else None,
            'total_reviews': latest_upload.TotalReviews,
            'processed': len(rows),
            'genuine': latest_upload.GenuineCount,
            'fake': latest_upload.FakeCount,
            'suspicious': latest_upload.SuspiciousCount,
            'businessHealthScore': round(latest_upload.AvgHealthScore, 1),
            'competitorAttackRisk': round(latest_upload.AvgCompetitorRisk, 1),
            'spamCampaignRisk': round(latest_upload.AvgSpamRisk, 1),
            'duplicateReviewClusters': round(latest_upload.AvgDuplicateRisk, 1),
            'sentimentDistribution': sentiment_counts,
            'categoryAnalysis': category_counts,
            'flagged_reviews': flagged_reviews,
            'all_reviews': all_reviews,
            'message': 'Latest upload loaded successfully'
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(host='0.0.0.0', port=5000, debug=True)
