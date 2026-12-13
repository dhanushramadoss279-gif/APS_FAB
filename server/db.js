// Enquiry storage using Node's built-in SQLite (no native dependencies).
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { config } from './config.js';

// node:sqlite prints an "experimental" warning once; keep logs clean.
const origEmit = process.emitWarning;
process.emitWarning = (w, ...a) => (String(w).includes('SQLite') ? undefined : origEmit.call(process, w, ...a));
const { DatabaseSync } = await import('node:sqlite');
process.emitWarning = origEmit;

mkdirSync(config.dataDir, { recursive: true });
export const UPLOAD_DIR = path.join(config.dataDir, 'uploads');
mkdirSync(UPLOAD_DIR, { recursive: true });

const db = new DatabaseSync(path.join(config.dataDir, 'enquiries.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS enquiries (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    reference     TEXT NOT NULL UNIQUE,
    created_at    TEXT NOT NULL,
    source        TEXT NOT NULL,          -- 'form' | 'chat'
    language      TEXT,
    name          TEXT NOT NULL,
    phone         TEXT NOT NULL,
    email         TEXT,
    service       TEXT NOT NULL,
    location      TEXT NOT NULL,
    description   TEXT NOT NULL,
    budget        TEXT,
    contact_time  TEXT,
    attachment    TEXT,                   -- JSON {file, originalName, mime, size}
    status        TEXT NOT NULL DEFAULT 'new'
  );
  CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries(created_at DESC);
`);

const insert = db.prepare(`
  INSERT INTO enquiries (reference, created_at, source, language, name, phone, email, service, location,
                         description, budget, contact_time, attachment)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

function newReference() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `APS-${ymd}-${randomBytes(3).toString('hex').toUpperCase()}`;
}

/** Persist a validated enquiry. Returns { id, reference, createdAt }. Throws on failure. */
export function saveEnquiry(e) {
  const reference = newReference();
  const createdAt = new Date().toISOString();
  const r = insert.run(
    reference, createdAt, e.source, e.language ?? null, e.name, e.phone, e.email ?? null, e.service,
    e.location, e.description, e.budget ?? null, e.contactTime ?? null,
    e.attachment ? JSON.stringify(e.attachment) : null,
  );
  return { id: Number(r.lastInsertRowid), reference, createdAt };
}

export function listEnquiries({ limit = 100, offset = 0, status } = {}) {
  const rows = status
    ? db.prepare('SELECT * FROM enquiries WHERE status = ? ORDER BY id DESC LIMIT ? OFFSET ?').all(status, limit, offset)
    : db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT ? OFFSET ?').all(limit, offset);
  const total = db.prepare('SELECT COUNT(*) AS n FROM enquiries').get().n;
  return { total: Number(total), items: rows.map((r) => ({ ...r, attachment: r.attachment ? JSON.parse(r.attachment) : null })) };
}

export function getEnquiry(id) {
  const r = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id);
  return r ? { ...r, attachment: r.attachment ? JSON.parse(r.attachment) : null } : null;
}

export const STATUSES = ['new', 'contacted', 'quoted', 'won', 'closed'];
export function setStatus(id, status) {
  return db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(status, id).changes > 0;
}
