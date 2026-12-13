import { saveEnquiry } from './db.js';
import { config } from './config.js';
import { validateEnquiry } from './validate.js';

/**
 * Validate and store an enquiry. Returns
 *   { ok: true, reference, createdAt } | { ok: false, errors } | throws on storage failure.
 */
export function submitEnquiry(input, { source, attachment = null, requireContactTime = false }) {
  const check = validateEnquiry(input, { requireContactTime });
  if (!check.ok) return check;
  const saved = saveEnquiry({ ...check.value, source, attachment });
  notify({ ...check.value, source, reference: saved.reference, createdAt: saved.createdAt, hasAttachment: !!attachment });
  return { ok: true, reference: saved.reference, createdAt: saved.createdAt, value: check.value };
}

// Optional: POST a JSON summary to a webhook (Slack/Discord/Zapier/Make/your CRM).
// The enquiry is already stored, so a failing webhook never loses data.
function notify(e) {
  if (!config.notifyWebhookUrl) return;
  const text =
    `New ${e.source} enquiry ${e.reference}\n${e.name} · ${e.phone}${e.email ? ` · ${e.email}` : ''}\n` +
    `${e.service} · ${e.location}\n${e.description}` +
    (e.budget ? `\nBudget: ${e.budget}` : '') + (e.contactTime ? `\nContact time: ${e.contactTime}` : '');
  fetch(config.notifyWebhookUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text, content: text, enquiry: e }),
    signal: AbortSignal.timeout(8000),
  }).catch((err) => console.warn('[notify] webhook failed:', err.message));
}
