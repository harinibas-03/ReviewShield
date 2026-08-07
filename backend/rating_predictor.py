"""
rating_predictor.py
-------------------
ReviewShield Rating Mismatch ML inference service.
Loads the trained Random Forest model, TF-IDF vectorizer, and encoders
from backend/models/ and exposes a single predict() function.
"""

import os
import joblib
import numpy as np

# ── Paths ──────────────────────────────────────────────────────────────────
_BASE   = os.path.dirname(os.path.abspath(__file__))
_MODELS = os.path.join(_BASE, 'models')

_MODEL_PATH    = os.path.join(_MODELS, 'rating_mismatch_model.pkl')
_TFIDF_PATH    = os.path.join(_MODELS, 'rating_mismatch_tfidf.pkl')
_ENCODERS_PATH = os.path.join(_MODELS, 'rating_mismatch_encoders.pkl')

# ── Lazy-loaded singletons ──────────────────────────────────────────────────
_model    = None
_tfidf    = None
_encoders = None

def _load():
    """Load all three model artifacts from disk exactly once."""
    global _model, _tfidf, _encoders
    if _model is not None:
        return  # already loaded

    print("[RatingML] Loading model artifacts from disk ...")
    _model    = joblib.load(_MODEL_PATH)
    _tfidf    = joblib.load(_TFIDF_PATH)
    _encoders = joblib.load(_ENCODERS_PATH)
    print("[RatingML] All artifacts loaded successfully (OK)")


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
    duplicate_score=0.0,
    promotional_score=0.0,
    ai_probability=0.0,
    burst_score=0.0
):
    """
    Predict the rating-review consistency using the trained Rating Mismatch model.
    """
    _load()

    # Infer sentiment if not provided
    if sentiment is None:
        text_lower = review_text.lower()
        neg_words = ['bad', 'worst', 'poor', 'defective', 'terrible', 'slow',
                     'broken', 'disappointing', 'scam', 'waste']
        pos_words = ['great', 'excellent', 'amazing', 'good', 'fast', 'love',
                     'perfect', 'outstanding', 'brilliant']
        neg_count = sum(1 for w in neg_words if w in text_lower)
        pos_count = sum(1 for w in pos_words if w in text_lower)
        sentiment = 'Negative' if neg_count > pos_count else 'Positive'

    # TF-IDF text transformation
    text_vec = _tfidf.transform([review_text]).toarray()

    # Numeric features
    numeric = np.array([[
        float(rating),
        float(duplicate_score),
        float(promotional_score),
        float(ai_probability),
        float(burst_score)
    ]])

    # Categorical features
    cat_category  = _safe_encode(_encoders['category_classes'],  category)
    cat_timeline  = _safe_encode(_encoders['timeline_classes'],  timeline_status)
    cat_sentiment = _safe_encode(_encoders['sentiment_classes'], sentiment)
    categorical = np.array([[cat_category, cat_timeline, cat_sentiment]])

    # Combine into single feature matrix
    X = np.hstack([text_vec, numeric, categorical])

    # Predict using trained Random Forest
    pred_idx   = _model.predict(X)[0]
    pred_proba = _model.predict_proba(X)[0]
    pred_label = _encoders['label_classes'][pred_idx]

    confidence = round(float(pred_proba[pred_idx]), 4)

    return {
        'prediction':    pred_label,
        'sentiment':     sentiment,
        'confidence':    confidence,
        'probabilities': {
            cls: round(float(prob), 4)
            for cls, prob in zip(_encoders['label_classes'], pred_proba)
        }
    }
