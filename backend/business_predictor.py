"""
business_predictor.py
---------------------
ReviewShield Business ML inference service.
Loads the trained Random Forest model, TF-IDF vectorizer, and encoders
from backend/models/ and exposes a single predict() function.
"""

import os
import joblib
import numpy as np

# ── Paths ──────────────────────────────────────────────────────────────────
_BASE   = os.path.dirname(os.path.abspath(__file__))
_MODELS = os.path.join(_BASE, 'models')

_MODEL_PATH    = os.path.join(_MODELS, 'business_model.pkl')
_TFIDF_PATH    = os.path.join(_MODELS, 'business_tfidf.pkl')
_ENCODERS_PATH = os.path.join(_MODELS, 'business_encoders.pkl')

# ── Lazy-loaded singletons ──────────────────────────────────────────────────
_model    = None
_tfidf    = None
_encoders = None

def _load():
    """Load all three model artifacts from disk exactly once."""
    global _model, _tfidf, _encoders
    if _model is not None:
        return  # already loaded

    _model    = joblib.load(_MODEL_PATH)
    _tfidf    = joblib.load(_TFIDF_PATH)
    _encoders = joblib.load(_ENCODERS_PATH)

def _safe_encode(encoder_classes, value, fallback=0):
    """Encode a value against known classes; return fallback index if unseen."""
    try:
        return list(encoder_classes).index(value)
    except ValueError:
        return fallback

def predict(
    review_text,
    rating=5,
    category="Electronics",
    timeline_status="Valid",
    sentiment=None,
    verified_purchase="Yes",
    review_source="Organic",
    campaign_flag="0",
    duplicate_score=0.0,
    promotional_score=0.0,
    ai_probability=0.0,
    burst_score=0.0,
    review_length=0,
    similarity_score=0.0,
    account_age_days=0.0,
    reviews_by_user=0.0
):
    """
    Predict the authenticity of a business review using the trained model.
    Returns prediction and specific Business Insights heuristics.
    """
    _load()

    # ── Infer sentiment if not provided ────────────────────────────────────
    if sentiment is None:
        text_lower = review_text.lower()
        neg_words = ['bad', 'worst', 'poor', 'defective', 'terrible', 'slow', 'broken', 'disappointing', 'scam', 'waste']
        pos_words = ['great', 'excellent', 'amazing', 'good', 'fast', 'love', 'perfect', 'outstanding', 'brilliant']
        neg_count = sum(1 for w in neg_words if w in text_lower)
        pos_count = sum(1 for w in pos_words if w in text_lower)
        sentiment = 'Negative' if neg_count > pos_count else 'Positive'

    # ── TF-IDF text transformation ─────────────────────────────────────────
    text_vec = _tfidf.transform([review_text]).toarray()

    # ── Numeric features ───────────────────────────────────────────────────
    # Order: 'Rating', 'DuplicateScore', 'SimilarityScore', 'BurstScore'
    numeric = np.array([[
        float(rating),
        float(duplicate_score),
        float(similarity_score),
        float(burst_score)
    ]])

    # ── Categorical features ───────────────────────────────────────────────
    cat_timeline  = _safe_encode(_encoders['timeline_classes'], timeline_status)
    cat_sentiment = _safe_encode(_encoders['sentiment_classes'], sentiment)
    cat_campaign  = _safe_encode(_encoders['campaign_classes'], campaign_flag)

    categorical = np.array([[cat_timeline, cat_sentiment, cat_campaign]])

    # ── Combine into single feature matrix ─────────────────────────────────
    X = np.hstack([text_vec, numeric, categorical])

    # ── Predict ────────────────────────────────────────────────────────────
    pred_idx   = _model.predict(X)[0]
    pred_proba = _model.predict_proba(X)[0]
    pred_label = _encoders['label_classes'][pred_idx]
    confidence = round(float(pred_proba[pred_idx]), 4)
    # ── Business Insights Heuristics ───────────────────────────────────────
    competitor_risk = (ai_probability * 40.0) + (burst_score * 40.0) + (20.0 if sentiment == 'Negative' else 0.0)
    spam_risk = (promotional_score * 50.0) + (50.0 if str(campaign_flag) == "1" else 0.0)
    duplicate_risk = (duplicate_score * 50.0) + (similarity_score * 50.0)
    
    avg_risk = (competitor_risk + spam_risk + duplicate_risk) / 3.0
    business_health = max(0.0, min(100.0, 100.0 - avg_risk))

    # ── Explainable AI: Feature Importances & Raw Inputs ───────────────────
    raw_features = {
        'Rating': rating,
        'Duplicate Score': duplicate_score,
        'Similarity Score': similarity_score,
        'Burst Score': burst_score,
        'Timeline Status': timeline_status,
        'Sentiment': sentiment,
        'Campaign Flag': campaign_flag
    }

    importances = {}
    if hasattr(_model, 'feature_importances_'):
        global_imp = _model.feature_importances_
        # Text features are the first N columns (e.g. 500)
        text_cols = text_vec.shape[1]
        
        # Calculate sum of all text feature importances
        importances['Text Content'] = round(float(np.sum(global_imp[:text_cols])), 4)
        
        # Map remaining 7 features
        feature_names = [
            'Rating', 'Duplicate Score', 'Similarity Score', 'Burst Score',
            'Timeline Status', 'Sentiment', 'Campaign Flag'
        ]
        
        for i, name in enumerate(feature_names):
            if text_cols + i < len(global_imp):
                importances[name] = round(float(global_imp[text_cols + i]), 4)

    return {
        'prediction': pred_label,
        'confidence': confidence,
        'business_insights': {
            'competitor_attack_risk': round(competitor_risk, 1),
            'spam_campaign_risk': round(spam_risk, 1),
            'duplicate_cluster_risk': round(duplicate_risk, 1),
            'business_health_score': round(business_health, 1)
        },
        'probabilities': {
            cls: round(float(prob), 4)
            for cls, prob in zip(_encoders['label_classes'], pred_proba)
        },
        'explainability': {
            'raw_features': raw_features,
            'feature_importances': importances
        }
    }

if __name__ == "__main__":
    # Quick Validation Test
    result = predict(
        review_text="This place is absolutely terrible. The worst experience ever.",
        rating=1,
        sentiment="Negative",
        ai_probability=0.8,
        burst_score=0.9,
        promotional_score=0.1,
        duplicate_score=0.5,
        similarity_score=0.6,
        campaign_flag="0"
    )
    print("Test Prediction:")
    import json
    print(json.dumps(result, indent=2))
