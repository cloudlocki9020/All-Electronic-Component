FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
ENV NODE_ENV=production
# فایل‌های کپی‌شده مالک root هستند؛ USER node باید بتواند آن‌ها را بخواند (و اگر لازم شد بنویسد)
RUN chown -R node:node /app
USER node
EXPOSE 3000
CMD ["node", "server.js"]
