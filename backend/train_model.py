import os
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix

def train_and_save_model():
    dataset_path = r"C:\Users\harin\Downloads\reviewshield_dataset.xlsx"
    output_dir = r"c:\reviewshield\backend\models"
    
    print(f"Loading dataset from: {dataset_path}")
    df = pd.read_excel(dataset_path)
    print(f"Dataset shape: {df.shape}")
    print(f"Label distribution:\n{df['Label'].value_counts()}\n")

    # 1. Initialize Encoders & Vectorizer
    label_encoder = LabelEncoder()
    category_encoder = LabelEncoder()
    timeline_encoder = LabelEncoder()
    sentiment_encoder = LabelEncoder()
    
    tfidf = TfidfVectorizer(max_features=500, stop_words='english', ngram_range=(1, 2))

    # 2. Encode Target and Categorical Features
    y = label_encoder.fit_transform(df['Label'])
    
    cat_category = category_encoder.fit_transform(df['Category'].astype(str))
    cat_timeline = timeline_encoder.fit_transform(df['TimelineStatus'].astype(str))
    cat_sentiment = sentiment_encoder.fit_transform(df['Sentiment'].astype(str))

    # 3. Fit & Transform Text Features
    text_features = tfidf.fit_transform(df['ReviewText'].fillna("")).toarray()

    # 4. Extract Numeric Features
    numeric_cols = ['Rating', 'DuplicateScore', 'PromotionalScore', 'AIProbability', 'BurstScore']
    numeric_features = df[numeric_cols].values

    # 5. Combine All Features into Matrix X
    categorical_features = np.column_stack([cat_category, cat_timeline, cat_sentiment])
    X = np.hstack([text_features, numeric_features, categorical_features])

    print(f"Feature matrix X shape: {X.shape}")
    print(f"Target vector y shape: {y.shape}")

    # 6. Train-Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # 7. Train Random Forest Classifier
    rf_model = RandomForestClassifier(n_estimators=100, random_state=42, class_weight='balanced')
    rf_model.fit(X_train, y_train)

    # 8. Evaluate Model
    y_pred = rf_model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print("\n--- Model Evaluation ---")
    print(f"Accuracy: {acc * 100:.2f}%")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=label_encoder.classes_))
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))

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

    joblib.dump(rf_model, model_file)
    joblib.dump(tfidf, tfidf_file)
    joblib.dump(encoders, encoders_file)

    print("\n--- Saved Artifacts ---")
    print(f"Model saved to: {model_file} ({os.path.getsize(model_file)} bytes)")
    print(f"TF-IDF saved to: {tfidf_file} ({os.path.getsize(tfidf_file)} bytes)")
    print(f"Encoders saved to: {encoders_file} ({os.path.getsize(encoders_file)} bytes)")
    print("\nTraining completed successfully!")

if __name__ == '__main__':
    train_and_save_model()
