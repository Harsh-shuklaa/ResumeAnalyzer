"""
Phase 5: NLP Preprocessing & TF-IDF Feature Extraction
Implements tokenization, stopword removal, stemming vs. lemmatization
comparison, and TF-IDF vectorization on the cleaned resume dataset.
"""

from pathlib import Path
import nltk
import pandas as pd
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer, WordNetLemmatizer
from nltk.tokenize import word_tokenize
from sklearn.feature_extraction.text import TfidfVectorizer

BASE_DIR = Path(__file__).resolve().parent.parent
PROCESSED_DIR = BASE_DIR / "data" / "processed"
CLEANED_CSV = PROCESSED_DIR / "cleaned_resumes.csv"
NLP_CSV = PROCESSED_DIR / "nlp_resumes.csv"

BOILERPLATE_STOPWORDS = {
    # Template / section words
    "exprience", "experience", "experienced", "month", "months", "year", "years",
    "less", "company", "description", "details", "skill", "skills", "project",
    "projects", "salary", "role", "responsibility", "responsibilities", "summary",
    "education", "university", "college", "school", "work", "working", "worked",
    # Months
    "january", "february", "march", "april", "may", "june", "july", "august",
    "september", "october", "november", "december", "jan", "feb", "mar", "apr",
    "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec",
    # Common Indian resume city names that caused overfitting
    "pune", "mumbai", "bangalore", "bengaluru", "hyderabad", "delhi", "chennai",
    "kolkata", "noida", "gurgaon", "india", "maharashtra", "karnataka",
}


def get_resume_stopwords() -> set[str]:
    """Return English stopwords combined with resume boilerplate/date/city noise."""
    return set(stopwords.words("english")) | BOILERPLATE_STOPWORDS


def ensure_nltk_resources() -> None:
    """Download required NLTK tokenizers, stopwords, and WordNet lemmatizer data into .venv/nltk_data."""
    nltk_dir = BASE_DIR.parent / ".venv" / "nltk_data"
    nltk_dir.mkdir(parents=True, exist_ok=True)
    if str(nltk_dir) not in nltk.data.path:
        nltk.data.path.insert(0, str(nltk_dir))

    resources = [
        ("tokenizers/punkt_tab", "punkt_tab"),
        ("corpora/stopwords", "stopwords"),
        ("corpora/wordnet", "wordnet"),
        ("corpora/omw-1.4", "omw-1.4"),
    ]
    for path, pkg in resources:
        try:
            nltk.data.find(path, paths=[str(nltk_dir)])
        except LookupError:
            nltk.download(pkg, download_dir=str(nltk_dir), quiet=True)


def demo_stemming_vs_lemmatization() -> None:
    """Show why Lemmatization is preferred over Stemming for resume text."""
    stemmer = PorterStemmer()
    lemmatizer = WordNetLemmatizer()
    sample_words = ["developing", "experienced", "databases", "analytics", "studies", "managed"]

    print("=== STEMMING vs. LEMMATIZATION DEMO ===")
    print(f"{'Original':<14} {'Stemmed (Porter)':<18} {'Lemmatized (WordNet)'}")
    print("-" * 54)
    for word in sample_words:
        print(f"{word:<14} {stemmer.stem(word):<18} {lemmatizer.lemmatize(word, pos='v')}")
    print()


def preprocess_nlp(text: str, stop_words: set[str], lemmatizer: WordNetLemmatizer) -> str:
    """Tokenize text, remove stopwords/numbers/single-char tokens, and lemmatize."""
    tokens = word_tokenize(str(text))
    processed_tokens = [
        lemmatizer.lemmatize(token)
        for token in tokens
        if token not in stop_words and not token.isdigit() and len(token) > 1
    ]
    return " ".join(processed_tokens)


def run_nlp_pipeline() -> None:
    ensure_nltk_resources()
    demo_stemming_vs_lemmatization()

    df = pd.read_csv(CLEANED_CSV)
    stop_words = get_resume_stopwords()
    lemmatizer = WordNetLemmatizer()

    # Apply tokenization, stopword removal, and lemmatization
    df["nlp_resume"] = df["cleaned_resume"].apply(
        lambda text: preprocess_nlp(text, stop_words, lemmatizer)
    )
    df.to_csv(NLP_CSV, index=False)
    print(f"Saved NLP-processed dataset to: {NLP_CSV}")

    # Demonstrate TF-IDF Vectorization (unigrams + bigrams)
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        max_features=3000,
        sublinear_tf=True,
    )
    tfidf_matrix = vectorizer.fit_transform(df["nlp_resume"])
    feature_names = vectorizer.get_feature_names_out()

    print(f"\n=== TF-IDF MATRIX SHAPE ===")
    print(f"Resumes: {tfidf_matrix.shape[0]}, Features (vocabulary size): {tfidf_matrix.shape[1]}")

    # Show top 10 highest TF-IDF terms for Row 0 (Data Science resume)
    row_0_scores = tfidf_matrix[0].toarray().flatten()
    top_indices = row_0_scores.argsort()[::-1][:10]
    print(f"\nTop 10 TF-IDF features for Row 0 ({df.loc[0, 'Category']}):")
    for idx in top_indices:
        print(f"  {feature_names[idx]:<24} {row_0_scores[idx]:.4f}")


if __name__ == "__main__":
    run_nlp_pipeline()
