// Claude (Anthropic API) chat provider with a manual tool-use loop.
// The API key stays on the server: the SDK reads ANTHROPIC_API_KEY from the environment.
import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';
import { SYSTEM_PROMPT, ENQUIRY_TOOL } from './prompt.js';

const MAX_TOOL_ROUNDS = 4;
let client;

export const name = 'anthropic';

function getClient() {
  client ??= new Anthropic({ timeout: config.ai.timeoutMs, maxRetries: 2 });
  return client;
}

function createMessage(messages) {
  const params = {
    model: config.ai.model,
    max_tokens: config.ai.maxTokens,
    output_config: { effort: config.ai.effort },
    system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
    tools: [ENQUIRY_TOOL],
    messages,
  };
  const c = getClient();
  if (config.ai.refusalFallback && config.ai.refusalFallback !== 'off') {
    // Server-side fallback: if the model declines, the API retries on Anthropic's recommended model.
    return c.beta.messages.create({
      ...params,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: config.ai.refusalFallback,
    });
  }
  return c.messages.create(params);
}

const textOf = (content) =>
  content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();

/**
 * Run one customer turn.
 * @param {object} session  - holds session.history (Anthropic message params, append-only)
 * @param {string} text     - the customer's message
 * @param {(input) => Promise<object>} runTool - executes submit_enquiry, returns a JSON-able result
 * @returns {{ reply: string, enquiry?: object }}
 */
export async function respond(session, text, runTool) {
  const startLen = session.history.length;
  session.history.push({ role: 'user', content: text });
  let enquiry;

  try {
    for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
      const res = await createMessage(session.history);

      if (res.stop_reason === 'refusal') {
        session.history.length = startLen; // drop the unanswered turn
        return { reply: null, refused: true };
      }

      // Keep the full assistant content (including thinking blocks) so history stays append-only.
      session.history.push({ role: 'assistant', content: res.content });

      const toolUses = res.content.filter((b) => b.type === 'tool_use');
      if (res.stop_reason !== 'tool_use' || toolUses.length === 0) {
        return { reply: textOf(res.content), enquiry };
      }
      const results = [];
      for (const tu of toolUses) {
        let out;
        if (round === MAX_TOOL_ROUNDS) {
          // Answer every tool_use so the history stays valid, then stop looping.
          out = { ok: false, error: 'Too many attempts in one turn. Ask the customer to try again.' };
        } else if (tu.name === ENQUIRY_TOOL.name) {
          out = await runTool(tu.input);
          if (out.ok) enquiry = { reference: out.reference };
        } else {
          out = { ok: false, error: `Unknown tool ${tu.name}` };
        }
        results.push({ type: 'tool_result', tool_use_id: tu.id, content: JSON.stringify(out), is_error: !out.ok });
      }
      session.history.push({ role: 'user', content: results });
      if (round === MAX_TOOL_ROUNDS) break;
    }
    return { reply: null, enquiry, incomplete: true };
  } catch (err) {
    // Roll back this turn so a retry starts from a consistent history - unless an enquiry
    // was already stored, in which case keep it so the model knows it was submitted.
    if (!enquiry) session.history.length = startLen;
    if (err instanceof Anthropic.AuthenticationError) console.error('[chat] Anthropic authentication failed - check ANTHROPIC_API_KEY');
    else if (err instanceof Anthropic.RateLimitError) console.error('[chat] Anthropic rate limit reached');
    else if (err instanceof Anthropic.APIError) console.error(`[chat] Anthropic API error ${err.status}: ${err.message}`);
    else console.error('[chat] provider error:', err);
    err.enquiry = enquiry;
    throw err;
  }
}
