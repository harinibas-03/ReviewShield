import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

df = pd.read_excel(r'C:\Users\harin\Downloads\reviewshield_dataset.xlsx')

print('=== DATASET INSPECTION ===')
print(f'Total rows: {df.shape[0]}')
print(f'ReviewText column dtype: {df["ReviewText"].dtype}')
print(f'Null ReviewText count: {df["ReviewText"].isnull().sum()}')
print(f'Empty string count: {(df["ReviewText"].astype(str).str.strip() == "").sum()}')
print()

# Show first 5 raw ReviewText values
print('=== FIRST 5 RAW ReviewText VALUES ===')
for i, txt in enumerate(df['ReviewText'].head(5)):
    print(f'  [{i}] ({type(txt).__name__}, len={len(str(txt))}): {str(txt)[:120]}')
print()

# Unique text count
unique_texts = df['ReviewText'].nunique()
print(f'Unique ReviewText values: {unique_texts} / {len(df)}')
print()

# Average word count per review
word_counts = df['ReviewText'].astype(str).str.split().str.len()
print(f'Avg words per review: {word_counts.mean():.1f}')
print(f'Min words: {word_counts.min()}, Max words: {word_counts.max()}')
print()

# Step 1: TF-IDF WITHOUT stop words, see total vocab
tfidf_no_stop = TfidfVectorizer(max_features=500, ngram_range=(1, 2))
tfidf_no_stop.fit(df['ReviewText'].fillna(''))
print(f'=== TF-IDF WITHOUT stop_words ===')
print(f'Vocabulary size: {len(tfidf_no_stop.vocabulary_)}')
print()

# Step 2: TF-IDF WITH stop words (what train_model.py uses)
tfidf_with_stop = TfidfVectorizer(max_features=500, stop_words='english', ngram_range=(1, 2))
tfidf_with_stop.fit(df['ReviewText'].fillna(''))
print(f'=== TF-IDF WITH stop_words="english" ===')
print(f'Vocabulary size: {len(tfidf_with_stop.vocabulary_)}')
print()

# Print ALL tokens from the with-stopwords version
tokens = sorted(tfidf_with_stop.vocabulary_.keys(), key=lambda k: tfidf_with_stop.vocabulary_[k])
print(f'=== ALL {len(tokens)} LEARNED TOKENS (with stop_words) ===')
for i, t in enumerate(tokens):
    print(f'  [{i:3d}] "{t}"')
print()

# Print first 50 tokens from no-stopwords version
tokens_full = sorted(tfidf_no_stop.vocabulary_.keys(), key=lambda k: tfidf_no_stop.vocabulary_[k])
print(f'=== FIRST 50 TOKENS (without stop_words) ===')
for i, t in enumerate(tokens_full[:50]):
    print(f'  [{i:3d}] "{t}"')
