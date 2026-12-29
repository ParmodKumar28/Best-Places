import "dotenv/config";

const { PORT, DB, JWT_SECRET, APP_CONTACT, TRUST_PROXY } = process.env;

export const env = {
  port: Number(PORT) || 8000,
  db: DB,
  jwtSecret: JWT_SECRET,
  contact: APP_CONTACT,
  // How many proxies sit in front of the API when hosted, so rate limits see real visitors
  trustProxy: Number(TRUST_PROXY) || 0,
};

export const requireEnv = (...names) => {
  const missing = names.filter((name) => !env[name]);
  if (!missing.length) return;
  console.error(`Missing settings in backend/.env: ${missing.join(", ")}. See .env.example.`);
  process.exit(1);
};
