FROM python:3.11-slim
WORKDIR /app

# System dependencies for ChromaDB
RUN apt-get update && apt-get install -y \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
COPY api/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the backend only; keep local environment files and frontend out of the image.
COPY api ./api
RUN mkdir -p /app/data

ENV IS_DOCKER=1

EXPOSE 10000
CMD ["sh", "-c", "uvicorn api.main:app --host 0.0.0.0 --port ${PORT:-10000}"]