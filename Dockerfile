# ---- مرحله‌ی ۱: نصب وابستگی‌های تولیدی ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# npm ci فقط وابستگی‌های production را نصب می‌کند و نسخه‌ها دقیقاً از package-lock می‌آید
# (npm install می‌تواند package-lock را بازنویسی کند و بیلد را غیرتکرارپذیر کند)
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

# ---- مرحله‌ی ۲: تصویر نهایی کوچک ----
FROM node:20-alpine AS runtime
ENV NODE_ENV=production \
    PORT=3000
WORKDIR /app

# tini: سیگنال‌های SIGTERM را درست به node می‌رساند (خاموشی تمیز در docker stop)
RUN apk add --no-cache tini

COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node server.js ./
COPY --chown=node:node lib ./lib
COPY --chown=node:node models ./models
COPY --chown=node:node public ./public
COPY --chown=node:node content ./content
# scripts لازم است: server.js در CONTENT_DATES فایل‌های scripts/iot-extra-N.js را می‌خواند
COPY --chown=node:node scripts ./scripts

USER node
EXPOSE 3000

# /healthz سبک است و به دیتابیس دست نمی‌زند؛ برای liveness مناسب است
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "server.js"]
