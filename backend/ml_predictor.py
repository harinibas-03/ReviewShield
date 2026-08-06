"""
ml_predictor.py
---------------
ReviewShield ML inference service.
Loads the trained Random Forest model, TF-IDF vectorizer, and encoders
from backend/models/ and exposes a single predict() function used by app.py.
"""

import os
import joblib
import numpy as np

# ── Paths ──────────────────────────────────────────────────────────────────
_BASE   = os.path.dirname(os.path.abspath(__file__))
_MODELS = os.path.join(_BASE, 'models')

_MODEL_PATH    = os.path.join(_MODELS, 'review_model.pkl')
_TFIDF_PATH    = os.path.join(_MODELS, 'tfidf.pkl')
_ENCODERS_PATH = os.path.join(_MODELS, 'encoders.pkl')

# ── Lazy-loaded singletons ──────────────────────────────────────────────────
_model    = None
_tfidf    = None
_encoders = None

def _load():
    """Load all three model artifacts from disk exactly once."""
    global _model, _tfidf, _encoders
    if _model is not None:
        return  # already loaded

    print("[ML] ---------------------------------------------------------")
    print("[ML] Loading model artifacts from disk ...")
    print(f"[ML]   review_model.pkl  -> {_MODEL_PATH}")
    print(f"[ML]   tfidf.pkl         -> {_TFIDF_PATH}")
    print(f"[ML]   encoders.pkl      -> {_ENCODERS_PATH}")

    _model    = joblib.load(_MODEL_PATH)
    _tfidf    = joblib.load(_TFIDF_PATH)
    _encoders = joblib.load(_ENCODERS_PATH)

    print(f"[ML] Model type   : {type(_model).__name__}")
    print(f"[ML] Estimators   : {_model.n_estimators} trees")
    print(f"[ML] Label classes: {_encoders['label_classes']}")
    print(f"[ML] TF-IDF vocab : {len(_tfidf.vocabulary_)} unique tokens")
    print(f"[ML] TF-IDF ngrams: {_tfidf.ngram_range}")
    print("[ML] All artifacts loaded successfully (OK)")
    print("[ML] ---------------------------------------------------------")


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
    Predict the authenticity of a review using the trained Random Forest model.

    Parameters
    ----------
    review_text       : str   – The raw review text (required).
    rating            : int   – Star rating 1-5 (default 5).
    category          : str   – Product category (default 'Electronics').
    timeline_status   : str   – 'Valid' or 'Invalid' (default 'Valid').
    sentiment         : str   – 'Positive' or 'Negative'. Auto-inferred if None.
    duplicate_score   : float – Pre-computed duplicate similarity score (0-1).
    promotional_score : float – Pre-computed promotional language score (0-1).
    ai_probability    : float – Pre-computed AI-generation probability (0-1).
    burst_score       : float – Pre-computed burst-posting anomaly score (0-1).

    Returns
    -------
    dict with keys: prediction, sentiment, confidence, trust_score, explanation, probabilities
    """
    _load()

    print("[ML] -- Inference Request --------------------------------")
    print(f"[ML] Text snippet    : '{review_text[:80].strip()}{'...' if len(review_text) > 80 else ''}'")
    print(f"[ML] rating={rating}  category='{category}'  timeline='{timeline_status}'")

    # ── Infer sentiment if not provided ────────────────────────────────────
    if sentiment is None:
        text_lower = review_text.lower()
        neg_words = ['bad', 'worst', 'poor', 'defective', 'terrible', 'slow',
                     'broken', 'disappointing', 'scam', 'waste']
        pos_words = ['great', 'excellent', 'amazing', 'good', 'fast', 'love',
                     'perfect', 'outstanding', 'brilliant']
        neg_count = sum(1 for w in neg_words if w in text_lower)
        pos_count = sum(1 for w in pos_words if w in text_lower)
        sentiment = 'Negative' if neg_count > pos_count else 'Positive'
        print(f"[ML] Sentiment auto-inferred -> '{sentiment}' (pos_hits={pos_count}, neg_hits={neg_count})")
    else:
        print(f"[ML] Sentiment provided      -> '{sentiment}'")

    # ── TF-IDF text transformation ─────────────────────────────────────────
    print(f"[ML] Running tfidf.transform() on review text ...")
    text_vec = _tfidf.transform([review_text]).toarray()
    nonzero_tfidf = int(np.count_nonzero(text_vec))
    print(f"[ML] TF-IDF vector shape     : {text_vec.shape}  (max_features={_tfidf.max_features})")
    print(f"[ML] Non-zero TF-IDF entries : {nonzero_tfidf} / {text_vec.shape[1]}")

    # ── Numeric features (must match training column order) ────────────────
    numeric = np.array([[
        float(rating),
        float(duplicate_score),
        float(promotional_score),
        float(ai_probability),
        float(burst_score)
    ]])
    print(f"[ML] Numeric features        : Rating={rating}, DupScore={duplicate_score}, "
          f"PromoScore={promotional_score}, AIProbability={ai_probability}, BurstScore={burst_score}")

    # ── Categorical features ───────────────────────────────────────────────
    cat_category  = _safe_encode(_encoders['category_classes'],  category)
    cat_timeline  = _safe_encode(_encoders['timeline_classes'],  timeline_status)
    cat_sentiment = _safe_encode(_encoders['sentiment_classes'], sentiment)
    categorical = np.array([[cat_category, cat_timeline, cat_sentiment]])
    print(f"[ML] Category idx={cat_category} ('{category}'), "
          f"Timeline idx={cat_timeline} ('{timeline_status}'), "
          f"Sentiment idx={cat_sentiment} ('{sentiment}')")

    # ── Combine into single feature matrix ─────────────────────────────────
    X = np.hstack([text_vec, numeric, categorical])
    print(f"[ML] Final feature vector    : shape={X.shape}  "
          f"(TF-IDF:{text_vec.shape[1]} + numeric:5 + categorical:3 = {X.shape[1]})")

    # ── Predict using trained Random Forest ────────────────────────────────
    print(f"[ML] Calling RandomForestClassifier.predict() ...")
    pred_idx   = _model.predict(X)[0]
    pred_proba = _model.predict_proba(X)[0]
    pred_label = _encoders['label_classes'][pred_idx]

    # confidence = probability of the winning class
    confidence = round(float(pred_proba[pred_idx]), 4)

    # trust score: 0-100 scale mapped by class
    if pred_label == 'Genuine':
        trust_score = round(60.0 + confidence * 40.0, 1)
    elif pred_label == 'Suspicious':
        trust_score = round(30.0 + confidence * 30.0, 1)
    else:  # Fake
        trust_score = round(confidence * 30.0, 1)

    # ── Terminal output ────────────────────────────────────────────────────
    prob_str = ', '.join(
        f"{cls}={prob:.4f}"
        for cls, prob in zip(_encoders['label_classes'], pred_proba)
    )
    print(f"[ML] -- Prediction Result ---------------------------------")
    print(f"[ML] Engine           : RandomForestClassifier (NOT heuristic fallback)")
    print(f"[ML] Predicted class  : {pred_label}  (class index={pred_idx})")
    print(f"[ML] Confidence       : {confidence:.4f}  ({confidence:.2%})")
    print(f"[ML] Probabilities    : [{prob_str}]")
    print(f"[ML] Trust Score      : {trust_score} / 100")
    print("[ML] ---------------------------------------------------------")

    # ── Explanation ────────────────────────────────────────────────────────
    explanations = {
        'Genuine':    "Natural language variation and realistic sentiment distribution detected. "
                      "Review pattern matches verified purchase behaviour.",
        'Suspicious': "Moderate promotional language or burst-posting anomaly detected. "
                      "Review requires human moderation before trust assignment.",
        'Fake':       "High structural similarity with known synthetic promotional campaigns. "
                      "Duplicate content and promotional cues breach authenticity thresholds."
    }
    explanation = explanations[pred_label]

    return {
        'prediction':    pred_label,
        'sentiment':     sentiment,
        'confidence':    confidence,
        'trust_score':   trust_score,
        'explanation':   explanation,
        'probabilities': {
            cls: round(float(prob), 4)
            for cls, prob in zip(_encoders['label_classes'], pred_proba)
        }
    }
