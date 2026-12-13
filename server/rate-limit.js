// Minimal in-memory fixed-window rate limiter (per client IP, per route group).
// Fine for a single server instance; use a shared store (e.g. Redis) if you run several.
export function rateLimit({ max, windowMs, name }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }, Math.min(windowMs, 60_000)).unref();

  return (req, res, next) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    let e = hits.get(key);
    if (!e || e.reset <= now) {
      e = { count: 0, reset: now + windowMs };
      hits.set(key, e);
    }
    e.count += 1;
    res.setHeader('RateLimit-Limit', String(max));
    res.setHeader('RateLimit-Remaining', String(Math.max(0, max - e.count)));
    if (e.count > max) {
      res.setHeader('Retry-After', String(Math.ceil((e.reset - now) / 1000)));
      return res.status(429).json({
        ok: false,
        error: 'rate_limited',
        message: 'Too many requests. Please wait a few minutes and try again, or contact us by phone or WhatsApp.',
        scope: name,
      });
    }
    next();
  };
}
