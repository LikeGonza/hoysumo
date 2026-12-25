// Desde la raíz con Node 24: node --test supabase/functions/coach-ai/usage.test.mts
import test from 'node:test';
import assert from 'node:assert/strict';
import { metered, type Usage } from './usage.ts';

async function read(data: string, kind: 'chat' | 'vision') {
  const rows: Usage[] = [];
  const bytes = new TextEncoder().encode(data);
  const input = new ReadableStream<Uint8Array>({
    start(c) { for (const byte of bytes) c.enqueue(Uint8Array.of(byte)); c.close(); },
  });
  const result = await new Response(metered(input, kind, r => rows.push(r))).text();
  assert.equal(result, data);
  assert.equal(rows.length, 1);
  return rows[0];
}

test('SSE fragmentado, CRLF, UTF-8 y último acumulado sin sumar parciales', async () => {
  const first = 'data: {"usageMetadata":{"promptTokenCount":12,"candidatesTokenCount":1}}\r\n\r\n';
  const last = 'data: {"text":"🍎 privado","usageMetadata":{"candidatesTokenCount":6,"thoughtsTokenCount":2,"totalTokenCount":20,"cachedContentTokenCount":4,"secret":"privado"}}';
  assert.deepEqual(await read(first + last, 'chat'), {
    input_tokens:12, output_tokens:6, thought_tokens:2, total_tokens:20, cached_tokens:4, outcome:'reported',
  });
});
test('visión conserva JSON y descarta campos ajenos, incluso dentro de usageMetadata', async () => {
  const data = '{"image":"privado","usageMetadata":{"promptTokenCount":42,"candidatesTokenCount":0,"toolUsePromptTokenCount":5,"user_id":"privado"}}';
  assert.deepEqual(await read(data,'vision'), {input_tokens:42, output_tokens:0, tool_prompt_tokens:5, outcome:'reported'});
});
test('sin datos o con valores inválidos nunca inventa ceros', async () => {
  for (const data of ['{}','{','{"usageMetadata":{"promptTokenCount":"25","candidatesTokenCount":-1,"totalTokenCount":1.5}}'])
    assert.deepEqual(await read(data,'vision'), {outcome:'missing'});
  assert.deepEqual(await read('data: [DONE]\n\n','chat'), {outcome:'missing'});
});
test('flujo interrumpido guarda una sola fila y propaga cancelación', async () => {
  const rows: Usage[] = [];
  let stopped = false;
  const source = new ReadableStream<Uint8Array>({cancel(){stopped=true;}});
  const stream = metered(source,'chat',r=>rows.push(r))!;
  await stream.cancel();
  assert.ok(stopped);
  assert.deepEqual(rows,[{outcome:'interrupted'}]);
});
test('error de lectura y cuerpo nulo', async () => {
  const rows: Usage[] = [];
  const source = new ReadableStream<Uint8Array>({start(c){c.error(new Error('interrupted'));}});
  await assert.rejects(new Response(metered(source,'chat',r=>rows.push(r))).text());
  assert.equal(metered(null,'vision',r=>rows.push(r)),null);
  assert.deepEqual(rows,[{outcome:'interrupted'},{outcome:'missing'}]);
});
