# Render compatibility Dockerfile for the backend service.
# The canonical backend image remains backend/Dockerfile; this file exists
# for an existing Render service configured to build from the repository root.
FROM python:3.12-bookworm

WORKDIR /app

COPY backend/requirements.txt ./requirements.txt
RUN apt-get update && apt-get install -y graphviz libgomp1 && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .

ENV PYTHONUNBUFFERED=1
ENV PORT=8080

EXPOSE 8080

CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8080}"]
