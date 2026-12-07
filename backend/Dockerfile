FROM python:3.12-slim

WORKDIR /app

COPY ml/requirements.txt ./ml/requirements.txt
COPY backend/requirements.txt ./backend/requirements.txt

RUN pip install --no-cache-dir -r ml/requirements.txt -r backend/requirements.txt

COPY ml ./ml
COPY backend ./backend

# Pre-download NLTK corpora into image
RUN python -c "import sys; sys.path.insert(0, 'ml/src'); from nlp_pipeline import ensure_nltk_resources; ensure_nltk_resources()"

WORKDIR /app/backend
EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
