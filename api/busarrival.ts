export interface ServerlessRequest {
  method?: string;
  query: Record<string, unknown>;
}

export interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => unknown;
  setHeader: (name: string, value: string) => unknown;
}

const LTA_BUS_ARRIVAL_V3_URL =
  'https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival';

function getSingleQueryParam(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value) && typeof value[0] === 'string') {
    return value[0].trim();
  }
  return '';
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const accountKey = process.env.LTA_ACCOUNT_KEY?.trim() ?? '';
  if (!accountKey) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({
      error:
        'LTA_ACCOUNT_KEY is not configured. Set LTA_ACCOUNT_KEY in your server environment variables.',
      code: 'MISSING_API_KEY',
    });
  }

  const busStopCode = getSingleQueryParam(req.query?.BusStopCode);
  if (!/^\d{5}$/.test(busStopCode)) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({
      error: 'A valid 5-digit BusStopCode query parameter is required.',
      code: 'INVALID_BUS_STOP_CODE',
    });
  }

  const serviceNo = getSingleQueryParam(req.query?.ServiceNo);
  if (serviceNo && !/^[0-9]{1,3}[A-Za-z]?$/.test(serviceNo)) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({
      error: 'ServiceNo must be a valid Singapore bus service number (e.g. 7, 190, 123M).',
      code: 'INVALID_SERVICE_NO',
    });
  }

  const upstreamUrl = new URL(LTA_BUS_ARRIVAL_V3_URL);
  upstreamUrl.searchParams.set('BusStopCode', busStopCode);
  if (serviceNo) {
    upstreamUrl.searchParams.set('ServiceNo', serviceNo.toUpperCase());
  }

  try {
    const upstreamResponse = await fetch(upstreamUrl.toString(), {
      method: 'GET',
      headers: {
        AccountKey: accountKey,
        accept: 'application/json',
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!upstreamResponse.ok) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(upstreamResponse.status === 401 || upstreamResponse.status === 403 ? 502 : upstreamResponse.status).json({
        error: `LTA DataMall upstream returned status ${upstreamResponse.status}.`,
        code: 'UPSTREAM_ERROR',
      });
    }

    const data = (await upstreamResponse.json()) as {
      BusStopCode?: string;
      Services?: unknown[];
    };

    // LTA DataMall v3 updates every 20 seconds
    res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=5');
    return res.status(200).json({
      BusStopCode: data.BusStopCode ?? busStopCode,
      Services: Array.isArray(data.Services) ? data.Services : [],
      FetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(isTimeout ? 504 : 502).json({
      error: isTimeout
        ? 'Timed out while waiting for LTA DataMall v3 response.'
        : 'Unable to reach LTA DataMall v3 endpoint.',
      code: isTimeout ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_UNREACHABLE',
    });
  }
}
