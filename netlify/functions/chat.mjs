export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response('Bad Request', { status: 400 });
  }

  const gatewayUrl = process.env.NETLIFY_AI_GATEWAY_BASE_URL;
  const gatewayKey = process.env.NETLIFY_AI_GATEWAY_KEY;

  // Fall back to direct Anthropic API key if AI Gateway isn't available (e.g. local dev)
  const apiUrl = gatewayUrl
    ? `${gatewayUrl}/anthropic/v1/messages`
    : 'https://api.anthropic.com/v1/messages';

  const authHeader = gatewayKey
    ? `Bearer ${gatewayKey}`
    : `Bearer ${process.env.ANTHROPIC_API_KEY}`;

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': authHeader,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  return Response.json(data, { status: response.status });
};

export const config = {
  path: '/api/chat',
};
