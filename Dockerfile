FROM node:22-bookworm-slim

# Videos are made in the visitor's browser, so the server needs only Node.
# To also run the older Python renderer: docker build --build-arg SERVER_RENDER=1 .
ARG SERVER_RENDER=0

WORKDIR /app

ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
# Node 22 needs this flag for its built-in SQLite (admin order history)
ENV NODE_OPTIONS="--experimental-sqlite"

RUN if [ "$SERVER_RENDER" = "1" ]; then \
      apt-get update \
      && apt-get install -y --no-install-recommends python3 python3-pip ffmpeg ca-certificates libatomic1 \
      && pip3 install --no-cache-dir --break-system-packages playwright pillow \
      && python3 -m playwright install --with-deps chromium \
      && rm -rf /var/lib/apt/lists/*; \
    fi

COPY package*.json ./
RUN npm ci

COPY . .

ENV NEXT_PUBLIC_SITE_URL=https://videlto.online
ENV NODE_ENV=production
ENV PORT=3000
ENV SERVER_RENDER=$SERVER_RENDER

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
