import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// Isolate every test run in its own data directory (set before server modules load).
export function useTempData() {
  process.env.DATA_DIR = mkdtempSync(path.join(tmpdir(), 'aps-test-'));
  return process.env.DATA_DIR;
}
