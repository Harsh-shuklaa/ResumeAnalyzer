# Smart Resume Intelligence

An AI-powered Resume Analysis and Job Matching System built from scratch using **classical Machine Learning and NLP** (no LLM APIs).

## Architecture

- **ML & NLP (`ml/`)**: Data cleaning, NLTK tokenization & lemmatization, TF-IDF vectorization, Stratified 3-Fold CV model comparison (Naive Bayes, Logistic Regression, Random Forest), PyMuPDF resume parsing, Cosine Similarity matching, and rule-based insights.
- **Backend (`backend/`)**: FastAPI REST API with SQLite (`resume_intelligence.db`) persistence.
- **Frontend (`frontend/`)**: React + Vite + Tailwind CSS dashboard.

## Running Locally

### 1. Start the FastAPI Backend
```powershell
cd "d:\projects\Smart Resume Intelligence\backend"
..\.venv\Scripts\uvicorn.exe app.main:app --reload
```
API docs available at: `http://127.0.0.1:8000/docs`

### 2. Start the React Frontend
```powershell
cd "d:\projects\Smart Resume Intelligence\frontend"
npm run dev
```
Open: `http://localhost:5173`

### 3. Re-running the ML Training Pipeline (Optional)
```powershell
cd "d:\projects\Smart Resume Intelligence"
.venv\Scripts\python.exe ml\src\download_data.py
.venv\Scripts\python.exe ml\src\eda.py
.venv\Scripts\python.exe ml\src\clean_data.py
.venv\Scripts\python.exe ml\src\nlp_pipeline.py
.venv\Scripts\python.exe ml\src\train_models.py
```
