# Stage 1: Production backend
FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1
ENV DJANGO_SETTINGS_MODULE=taskforge.settings.production

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY backend/requirements/base.txt requirements.txt
RUN pip install --no-cache-dir -r requirements.txt gunicorn

# Copy backend code
COPY backend/ .

EXPOSE 8000

CMD exec gunicorn taskforge.wsgi:application --bind 0.0.0.0:$PORT --workers 2
