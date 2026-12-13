import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Load .env (Node's built-in loader; real environment variables take precedence).
const envFile = path.join(ROOT, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const env = (k, d = '') => (process.env[k] ?? d).trim();
const int = (k, d) => {
  const n = Number.parseInt(env(k), 10);
  return Number.isFinite(n) ? n : d;
};

export const config = {
  port: int('PORT', 3000),
  host: env('HOST', '0.0.0.0'),
  // Set when running behind a reverse proxy / PaaS so req.ip is the real client IP.
  trustProxy: env('TRUST_PROXY', 'false'),
  // Comma-separated origins allowed to call the API cross-origin (e.g. a static site on another domain).
  allowedOrigins: env('ALLOWED_ORIGINS').split(',').map((s) => s.trim()).filter(Boolean),
  dataDir: path.resolve(ROOT, env('DATA_DIR', 'data')),
  adminToken: env('ADMIN_TOKEN'),
  maxUploadMb: int('MAX_UPLOAD_MB', 8),
  notifyWebhookUrl: env('NOTIFY_WEBHOOK_URL'),
  ai: {
    // "anthropic" | "offline". Empty = anthropic when a credential is present, otherwise offline.
    provider: env('AI_PROVIDER').toLowerCase(),
    model: env('AI_MODEL', 'claude-opus-5-5'),
    effort: env('AI_EFFORT', 'low'), // chat replies are short; raise if answers need more care
    maxTokens: int('AI_MAX_TOKENS', 8000),
    // Server-side refusal fallback (Claude API). Set to "off" for models/platforms that don't support it.
    refusalFallback: env('AI_REFUSAL_FALLBACK', 'default'),
    timeoutMs: int('AI_TIMEOUT_MS', 45000),
  },
  rate: {
    chatPerWindow: int('RATE_CHAT_MAX', 30),
    chatWindowMin: int('RATE_CHAT_WINDOW_MIN', 5),
    enquiryPerWindow: int('RATE_ENQUIRY_MAX', 5),
    enquiryWindowMin: int('RATE_ENQUIRY_WINDOW_MIN', 15),
  },
};

export function hasAnthropicCredential() {
  return Boolean(env('ANTHROPIC_API_KEY') || env('ANTHROPIC_AUTH_TOKEN') || env('ANTHROPIC_PROFILE'));
}
