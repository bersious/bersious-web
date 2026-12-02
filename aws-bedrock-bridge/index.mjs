/* Momon AWS Bedrock bridge — Node.js 20.x Lambda (Function URL, Auth: NONE).
 * AWS SDK v3 (@aws-sdk/client-bedrock-runtime) ships in the Lambda runtime.
 * No package.json / node_modules needed. */
import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': '*'
};

const client = new BedrockRuntimeClient({ region: 'us-east-1' });

const reply = (statusCode, payload) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS },
  body: JSON.stringify(payload)
});

export const handler = async (event) => {
  if (event?.requestContext?.http?.method === 'OPTIONS') return reply(200, { ok: true });
  try {
    const raw = typeof event?.body === 'string' ? event.body : JSON.stringify(event?.body ?? {});
    const input = raw ? JSON.parse(raw) : {};
    const modelId = typeof input.modelId === 'string' && input.modelId.trim()
      ? input.modelId.trim()
      : 'us.amazon.nova-lite-v1:0';
    const userMessage = String(input.message ?? input.userMessage ?? '');
    const systemPrompt = String(input.systemPrompt ?? 'Bạn là Momon, người giữ két thân thiết. Trả lời ngắn gọn bằng tiếng Việt.');

    const command = new ConverseCommand({
      modelId,
      messages: [{ role: 'user', content: [{ text: userMessage }] }],
      system: [{ text: systemPrompt }],
      inferenceConfig: { maxTokens: 512, temperature: 0.7 }
    });

    const result = await client.send(command);
    const text = result?.output?.message?.content?.filter(c => typeof c?.text === 'string')
      .map(c => c.text).join('\n').trim();
    return reply(200, { text: text || '', modelUsed: modelId });
  } catch (error) {
    return reply(502, { error: String(error?.message || error || 'Bedrock request failed') });
  }
};
