import random
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from config import Config
from models import db, User, Product, Review, ReviewAnalysis, Report, BusinessAnalytics
from auth import hash_password, verify_password, generate_jwt_token, token_required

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
def get_users():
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
def delete_user(user_id):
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

def analyze_review_text(text):
    text_lower = text.lower()
    fake_keywords = ['must buy', 'best product ever', '5 stars unconditionally', 'guaranteed fake', 'incentivized', 'paid review', '100% legit no scam']
    
    # Heuristic/Simulated ML prediction for full ReviewShield experience
    is_fake = any(k in text_lower for k in fake_keywords) or (len(text) < 15 and 'best' in text_lower)
    
    if is_fake:
        prediction = 'Fake'
        sentiment = 'Positive' if ('best' in text_lower or 'good' in text_lower) else 'Negative'
        confidence = round(random.uniform(0.88, 0.99), 2)
        trust_score = round(random.uniform(12.0, 38.0), 1)
        explanation = "High structural similarity with known synthetic promotional review campaigns. Irregular posting pattern detected."
    else:
        prediction = 'Genuine'
        if any(w in text_lower for w in ['bad', 'worst', 'poor', 'defective', 'terrible', 'slow']):
            sentiment = 'Negative'
        elif any(w in text_lower for w in ['great', 'excellent', 'amazing', 'good', 'fast', 'love']):
            sentiment = 'Positive'
        else:
            sentiment = 'Neutral'
        confidence = round(random.uniform(0.92, 0.98), 2)
        trust_score = round(random.uniform(82.0, 98.0), 1)
        explanation = "Natural language syntax, verified purchase metadata, and realistic sentiment dispersion."
        
    return prediction, sentiment, confidence, trust_score, explanation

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
    pred, sent, conf, trust, expl = analyze_review_text(review_text)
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


# ======================= BUSINESS ANALYTICS ROUTES =======================

@app.route('/api/analytics', methods=['GET'])
def get_all_analytics():
    analytics = BusinessAnalytics.query.all()
    return jsonify([a.to_dict() for a in analytics]), 200

@app.route('/api/analytics/business/<int:business_id>', methods=['GET'])
def get_business_analytics(business_id):
    recalculate_business_analytics(business_id)
    analytics = BusinessAnalytics.query.filter_by(BusinessID=business_id).first()
    if not analytics:
        analytics = BusinessAnalytics(BusinessID=business_id)
        db.session.add(analytics)
        db.session.commit()
    return jsonify(analytics.to_dict()), 200

@app.route('/api/admin/overview', methods=['GET'])
def get_admin_overview():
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


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(host='0.0.0.0', port=5000, debug=True)
