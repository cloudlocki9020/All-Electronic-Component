const { Schema, model } = require('mongoose');
// شمارنده‌ی محدودیت نرخ: هر سند یک «سطل» است (کلید = نوع محدودیت + IP + مسیر)
// windowStart = شروع پنجره‌ی فعلی، hits = تعداد درخواست‌های داخل آن پنجره
// expiresAt با TTL index خودش سطل‌های کهنه را پاک می‌کند (mongod هر ۶۰ ثانیه یک‌بار)
module.exports = model('RateLimit', new Schema({
  key: { type: String, unique: true },
  hits: { type: Number, default: 0 },
  windowStart: { type: Date, default: Date.now },
  expiresAt: { type: Date, index: { expires: 0 } }
}, { minimize: false }));
