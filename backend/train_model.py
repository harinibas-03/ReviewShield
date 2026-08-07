import os
import time
import pandas as pd
import numpy as np
import joblib
import gc
import scipy.sparse as sp
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix

def train_and_save_model():
    start_time = time.time()
    
    dataset_path = r"C:\Users\harin\Downloads\datatset_training.xlsx"
    output_dir = r"c:\reviewshield\backend\models"
    
    print(f"Checking dataset at: {dataset_path}", flush=True)
    if not os.path.exists(dataset_path):
        raise FileNotFoundError(f"Dataset not found at: {dataset_path}")
        
    print("Reading dataset headers...", flush=True)
    header_df = pd.read_excel(dataset_path, nrows=2)
    
    # Check mapping
    standard_features = {
        'Label': ['label', 'class', 'target', 'category_label'],
        'ReviewText': ['reviewtext', 'review_text', 'text', 'review', 'body'],
        'Category': ['category', 'product_category', 'prod_category'],
        'TimelineStatus': ['timelinestatus', 'timeline_status', 'timeline'],
        'Sentiment': ['sentiment', 'polarity', 'feeling'],
        'Rating': ['rating', 'stars', 'score', 'star_rating'],
        'DuplicateScore': ['duplicatescore', 'duplicate_score', 'similarity_score'],
        'PromotionalScore': ['promotionalscore', 'promotional_score', 'promo_score'],
        'AIProbability': ['aiprobability', 'ai_probability', 'ai_prob', 'ai_score'],
        'BurstScore': ['burstscore', 'burst_score']
    }
    
    use_cols = []
    col_mapping = {}
    for std_name, aliases in standard_features.items():
        matched_col = None
        for col in header_df.columns:
            if col == std_name:
                matched_col = col
                break
        if not matched_col:
            for col in header_df.columns:
                if col.lower() == std_name.lower() or col.lower() in [a.lower() for a in aliases]:
                    matched_col = col
                    break
        if matched_col is None:
            raise ValueError(f"Required feature '{std_name}' could not be mapped to any column in the dataset. "
                             f"Available columns: {list(header_df.columns)}")
        use_cols.append(matched_col)
        col_mapping[matched_col] = std_name
        
    print(f"Loading selected columns from dataset: {use_cols}", flush=True)
    df = pd.read_excel(dataset_path, usecols=use_cols)
    
    # Rename to standard names
    df = df.rename(columns=col_mapping)
    
    dataset_shape = df.shape
    print(f"Dataset shape: {dataset_shape}", flush=True)
    
    label_counts = df['Label'].value_counts()
    print(f"Label distribution:\n{label_counts}\n", flush=True)

    # 1. Initialize Encoders & Vectorizer
    label_encoder = LabelEncoder()
    category_encoder = LabelEncoder()
    timeline_encoder = LabelEncoder()
    sentiment_encoder = LabelEncoder()
    
    tfidf = TfidfVectorizer(
        max_features=15000, 
        stop_words='english', 
        ngram_range=(1, 2),
        min_df=5
    )

    # 2. Encode Target and Categorical Features
    print("Encoding target and categorical features...", flush=True)
    y = label_encoder.fit_transform(df['Label'])
    
    cat_category = category_encoder.fit_transform(df['Category'].astype(str))
    cat_timeline = timeline_encoder.fit_transform(df['TimelineStatus'].astype(str))
    cat_sentiment = sentiment_encoder.fit_transform(df['Sentiment'].astype(str))

    # 3. Fit & Transform Text Features (Memory optimized: keep sparse)
    print("Vectorizing ReviewText features...", flush=True)
    text_features = tfidf.fit_transform(df['ReviewText'].fillna(""))
    vocab_size = len(tfidf.vocabulary_)
    print(f"TF-IDF vocabulary size: {vocab_size}", flush=True)

    # 4. Extract Numeric Features
    numeric_cols = ['Rating', 'DuplicateScore', 'PromotionalScore', 'AIProbability', 'BurstScore']
    numeric_features = df[numeric_cols].values.astype(np.float32)

    # 5. Combine All Features into a Sparse Matrix X
    print("Combining features into sparse design matrix X...", flush=True)
    categorical_features = np.column_stack([cat_category, cat_timeline, cat_sentiment])
    other_features = np.hstack([numeric_features, categorical_features])
    other_features_sparse = sp.csr_matrix(other_features, dtype=np.float32)
    
    X = sp.hstack([text_features, other_features_sparse], format='csr')

    print(f"Feature matrix X shape: {X.shape}", flush=True)
    print(f"Target vector y shape: {y.shape}", flush=True)

    # Free up memory
    del df, cat_category, cat_timeline, cat_sentiment, numeric_features, categorical_features, other_features, other_features_sparse
    gc.collect()

    # 6. Train-Test Split (with stratification)
    print("Performing stratified 80/20 train-test split...", flush=True)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    train_size = X_train.shape[0]
    test_size = X_test.shape[0]
    print(f"Train size: {train_size}, Test size: {test_size}", flush=True)
    
    # Reclaim memory from full matrix X
    dataset_size = len(y)
    class_dist = pd.Series(y).value_counts().to_dict()
    class_dist_mapped = {label_encoder.classes_[k]: v for k, v in class_dist.items()}
    
    del X
    gc.collect()

    # 7. Train Random Forest Classifier (with live progress verbose=1)
    print("Training RandomForestClassifier (this will print live progress below)...", flush=True)
    train_start = time.time()
    rf_model = RandomForestClassifier(
        n_estimators=200, 
        random_state=42, 
        n_jobs=-1,
        verbose=1
    )
    rf_model.fit(X_train, y_train)
    train_end = time.time()
    training_time = train_end - train_start

    # Free train data to save RAM for evaluation/saving
    del X_train, y_train
    gc.collect()

    # 8. Evaluate Model
    print("\nEvaluating model on test set...", flush=True)
    y_pred = rf_model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    
    print("\n================ ML Training Metrics ================", flush=True)
    print(f"Dataset Shape: {dataset_shape}", flush=True)
    print(f"Dataset Size: {dataset_size}", flush=True)
    print(f"Class Distribution: {class_dist_mapped}", flush=True)
    print(f"TF-IDF Vocabulary Size: {vocab_size}", flush=True)
    print(f"Train/Test sizes: Train={train_size}, Test={test_size}", flush=True)
    print(f"Accuracy: {acc:.6f} ({acc * 100:.4f}%)", flush=True)
    print(f"Training Time: {training_time:.2f} seconds ({training_time/60.0:.2f} minutes)", flush=True)
    print("\nClassification Report:", flush=True)
    print(classification_report(y_test, y_pred, target_names=label_encoder.classes_), flush=True)
    print("Confusion Matrix:", flush=True)
    print(confusion_matrix(y_test, y_pred), flush=True)
    print("=====================================================", flush=True)

    # 9. Prepare Encoders Dict
    encoders = {
        'label_encoder': label_encoder,
        'category_encoder': category_encoder,
        'timeline_encoder': timeline_encoder,
        'sentiment_encoder': sentiment_encoder,
        'numeric_cols': numeric_cols,
        'label_classes': label_encoder.classes_.tolist(),
        'category_classes': category_encoder.classes_.tolist(),
        'timeline_classes': timeline_encoder.classes_.tolist(),
        'sentiment_classes': sentiment_encoder.classes_.tolist()
    }

    # 10. Save Artifacts to backend/models/
    os.makedirs(output_dir, exist_ok=True)
    
    model_file = os.path.join(output_dir, 'review_model.pkl')
    tfidf_file = os.path.join(output_dir, 'tfidf.pkl')
    encoders_file = os.path.join(output_dir, 'encoders.pkl')

    print("Saving model artifacts...", flush=True)
    joblib.dump(rf_model, model_file)
    joblib.dump(tfidf, tfidf_file)
    joblib.dump(encoders, encoders_file)

    print("\n--- Saved Artifacts ---", flush=True)
    print(f"Model saved to: {model_file} ({os.path.getsize(model_file)} bytes)", flush=True)
    print(f"TF-IDF saved to: {tfidf_file} ({os.path.getsize(tfidf_file)} bytes)", flush=True)
    print(f"Encoders saved to: {encoders_file} ({os.path.getsize(encoders_file)} bytes)", flush=True)
    
    total_run_time = time.time() - start_time
    print(f"\nTraining and saving completed successfully in {total_run_time:.2f} seconds!", flush=True)

if __name__ == '__main__':
    train_and_save_model()
