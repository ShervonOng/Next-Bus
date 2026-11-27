export interface ServerlessRequest {
  method?: string;
  query: Record<string, unknown>;
}

export interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => unknown;
  setHeader: (name: string, value: string) => unknown;
}

export default function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
) {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ltaKeyConfigured = Boolean(
    process.env.LTA_ACCOUNT_KEY && process.env.LTA_ACCOUNT_KEY.trim().length > 0
  );

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    status: 'ok',
    service: 'nextbus-sg-api',
    ltaKeyConfigured,
    upstream: 'https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival',
    timestamp: new Date().toISOString(),
  });
}
