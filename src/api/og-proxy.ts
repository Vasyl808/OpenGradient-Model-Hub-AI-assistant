import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = (req.query.path as string) ?? '';
  const queryParams = { ...req.query };
  delete queryParams.path;

  const qs = new URLSearchParams(queryParams as Record<string, string>).toString();
  const url = `https://hub-api.opengradient.ai/api/v0/${path}${qs ? `?${qs}` : ''}`;

  const response = await fetch(url, {
    method: req.method,
    headers: {
      'Accept': 'application/json',
      'Referer': 'https://hub.opengradient.ai/',
      'Origin': 'https://hub.opengradient.ai',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
    body: req.method !== 'GET' ? JSON.stringify(req.body) : undefined,
  });

  const data = await response.json();
  res.status(response.status).json(data);
}