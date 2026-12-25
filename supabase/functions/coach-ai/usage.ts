// Gemini entrega acumulados, no incrementos. Solo salen de aquí contadores validados.
type Counts = Partial<Record<'input_tokens' | 'output_tokens' | 'thought_tokens' |
  'tool_prompt_tokens' | 'cached_tokens' | 'total_tokens', number>>;
export type Usage = Counts & { outcome: 'reported' | 'missing' | 'interrupted' | 'upstream_error' };
const fields = {
  input_tokens: 'promptTokenCount', output_tokens: 'candidatesTokenCount',
  thought_tokens: 'thoughtsTokenCount', tool_prompt_tokens: 'toolUsePromptTokenCount',
  cached_tokens: 'cachedContentTokenCount', total_tokens: 'totalTokenCount',
} as const;

// Reenvía los bytes originales sin esperar a la BD ni duplicar la petición.
export function metered(body: ReadableStream<Uint8Array> | null, kind: 'chat' | 'vision' | 'json',
                        save: (row: Usage) => void) {
  const counts: Counts = {};
  const decoder = new TextDecoder();
  let pending = '', event = '', finished = false, invalid = false;
  function parse(data: string) {
    if (!data.trim() || data.trim() === '[DONE]') return;
    try {
      const meta = JSON.parse(data)?.usageMetadata;
      if (!meta) return;
      for (const key of Object.keys(fields) as (keyof Counts)[]) {
        const n = meta[fields[key]];
        if (Number.isInteger(n) && n >= 0 && n <= 2147483647) counts[key] = n;
      }
    } catch { invalid = true; }
  }
  function consume(chunk: string) {
    if (invalid) return;
    pending += chunk;
    if (kind === 'chat') {
      const lines = pending.split(/\r?\n/);
      pending = lines.pop()!;
      for (const line of lines) {
        if (!line) { parse(event); event = ''; }
        else if (line.startsWith('data:')) event += line.slice(5) + '\n';
      }
    }
    // Limitar memoria incluso ante una respuesta mal formada.
    if (pending.length + event.length > 512_000) {
      invalid = true;
      pending = event = '';
    }
  }
  function finish(interrupted = false) {
    if (finished) return;
    finished = true;
    if (!interrupted && !invalid) {
      consume(decoder.decode() + (kind === 'chat' ? '\n\n' : ''));
      if (kind !== 'chat') parse(pending);
    }
    const complete = !invalid && counts.input_tokens != null && counts.output_tokens != null;
    save({ ...counts, outcome: interrupted ? 'interrupted' : complete ? 'reported' : 'missing' });
  }
  if (!body) { finish(); return null; }
  const reader = body.getReader();
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (finished) return;
        if (done) { finish(); controller.close(); return; }
        consume(decoder.decode(value, { stream: true }));
        controller.enqueue(value);
      } catch (err) {
        finish(true);
        controller.error(err);
      }
    },
    cancel(reason) { finish(true); return reader.cancel(reason); },
  });
}
