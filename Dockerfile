FROM node:22-bookworm-slim

ENV NODE_ENV=production \
    PYTHONUNBUFFERED=1 \
    ML_SERVICE_URL=http://127.0.0.1:8001

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    supervisor \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Node.js backend dependencies
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev

# Install Python ML service dependencies
COPY ml-service/requirements.txt ./ml-service/
RUN pip3 install --no-cache-dir --break-system-packages -r ml-service/requirements.txt

# Copy application source
COPY backend/src ./backend/src
COPY ml-service/app ./ml-service/app
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf

RUN mkdir -p /app/backend/uploads

EXPOSE 5000

CMD ["supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
