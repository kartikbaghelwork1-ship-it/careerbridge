FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home appuser && mkdir /data && chown appuser /data
COPY backend ./backend
COPY dist ./dist
COPY wsgi.py .
USER appuser
ENV CAREERBRIDGE_DB=/data/careerbridge.sqlite3
EXPOSE 8000
# Shell form so $PORT (set by hosts like Render/Railway) is substituted at start; falls back to 8000 locally.
CMD gunicorn --bind 0.0.0.0:${PORT:-8000} --workers 1 --threads 4 wsgi:app
