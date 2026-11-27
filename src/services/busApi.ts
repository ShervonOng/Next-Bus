import { SINGAPORE_BUS_STOPS } from '../data/singaporeBusData';
import {
  ApiHealthResponse,
  BusArrivalResponse,
  BusArrivalSlot,
  BusLoad,
  BusServiceArrival,
  BusStop,
  BusStopServiceMeta,
  BusType,
} from '../types/bus';

const customPreviewStops = new Map<string, BusStop>();

function hashCode(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function getSimulatedLoad(seed: number): BusLoad {
  const mod = seed % 10;
  if (mod < 5) return 'SEA';
  if (mod < 8) return 'SDA';
  return 'LSD';
}

function getSimulatedType(serviceNo: string, seed: number): BusType {
  if (serviceNo.startsWith('29') || serviceNo.startsWith('38') || serviceNo === '123M') {
    return seed % 4 === 0 ? 'BD' : 'SD';
  }
  if (seed % 3 !== 0) return 'DD';
  return seed % 5 === 0 ? 'BD' : 'SD';
}

function buildArrivalSlot(
  busStopCode: string,
  meta: BusStopServiceMeta,
  etaSeconds: number,
  busIndex: number,
  seedBase: number
): BusArrivalSlot {
  const arrivalDate = new Date(Date.now() + etaSeconds * 1000);
  const slotSeed = seedBase + busIndex * 17;

  return {
    OriginCode: busStopCode,
    DestinationCode: `${(hashCode(meta.destination) % 89999) + 10000}`,
    DestinationName: meta.destination,
    EstimatedArrival: arrivalDate.toISOString(),
    Latitude: '1.30428',
    Longitude: '103.83396',
    VisitNumber: '1',
    Load: getSimulatedLoad(slotSeed),
    Feature: slotSeed % 11 === 0 ? '' : 'WAB',
    Type: getSimulatedType(meta.serviceNo, slotSeed),
  };
}

export function getBusStopByCode(code: string): BusStop | undefined {
  const normalized = code.trim();
  return (
    SINGAPORE_BUS_STOPS.find((stop) => stop.BusStopCode === normalized) ??
    customPreviewStops.get(normalized)
  );
}

export function createPreviewStopForCode(code: string): BusStop {
  const normalized = code.trim();
  const existing = getBusStopByCode(normalized);
  if (existing) return existing;

  const seed = hashCode(normalized);
  const sampleServices: BusStopServiceMeta[] = [
    { serviceNo: `${(seed % 85) + 10}`, operator: 'SBST', destination: 'Tampines Int', headwayMins: 9 },
    { serviceNo: `${(seed % 90) + 101}`, operator: 'SMRT', destination: 'Marina Ctr Ter', headwayMins: 11 },
    { serviceNo: `${(seed % 50) + 150}`, operator: 'TTS', destination: 'Jurong East Int', headwayMins: 13 },
    { serviceNo: `${(seed % 40) + 851}`, operator: 'GAS', destination: 'Punggol Int', headwayMins: 12 },
  ];

  const generated: BusStop = {
    BusStopCode: normalized,
    RoadName: 'Simulated Preview Stop',
    Description: `Bus Stop ${normalized}`,
    Region: 'Central',
    Latitude: 1.305,
    Longitude: 103.835,
    Services: sampleServices,
  };

  customPreviewStops.set(normalized, generated);
  return generated;
}

export function searchBusStops(query: string): BusStop[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return SINGAPORE_BUS_STOPS;

  return SINGAPORE_BUS_STOPS.filter((stop) => {
    if (stop.BusStopCode.toLowerCase().includes(trimmed)) return true;
    if (stop.Description.toLowerCase().includes(trimmed)) return true;
    if (stop.RoadName.toLowerCase().includes(trimmed)) return true;
    if (stop.NearbyMrt?.toLowerCase().includes(trimmed)) return true;
    if (stop.Services.some((s) => s.serviceNo.toLowerCase() === trimmed)) return true;
    return false;
  });
}

function buildSimulatedArrivals(stop: BusStop, notice?: string): BusArrivalResponse {
  const nowSeconds = Math.floor(Date.now() / 1000);

  const Services: BusServiceArrival[] = stop.Services.map((meta) => {
    const headwaySec = meta.headwayMins * 60;
    const seedBase = hashCode(`${stop.BusStopCode}-${meta.serviceNo}`);
    const phaseOffset = seedBase % headwaySec;

    const cycle1 = headwaySec - ((nowSeconds + phaseOffset) % headwaySec);
    const eta1Sec = Math.max(15, cycle1);
    const eta2Sec = eta1Sec + headwaySec + ((seedBase % 3) - 1) * 45;
    const eta3Sec = eta2Sec + headwaySec + ((seedBase % 5) - 2) * 35;

    const cycleNumber = Math.floor((nowSeconds + phaseOffset) / headwaySec);

    return {
      ServiceNo: meta.serviceNo,
      Operator: meta.operator,
      NextBus: buildArrivalSlot(stop.BusStopCode, meta, eta1Sec, 1, seedBase + cycleNumber),
      NextBus2: buildArrivalSlot(stop.BusStopCode, meta, eta2Sec, 2, seedBase + cycleNumber),
      NextBus3: buildArrivalSlot(stop.BusStopCode, meta, eta3Sec, 3, seedBase + cycleNumber),
    };
  });

  Services.sort((a, b) => {
    const numA = parseInt(a.ServiceNo, 10);
    const numB = parseInt(b.ServiceNo, 10);
    if (numA !== numB) return numA - numB;
    return a.ServiceNo.localeCompare(b.ServiceNo);
  });

  return {
    BusStopCode: stop.BusStopCode,
    Services,
    FetchedAt: new Date().toISOString(),
    source: 'preview',
    notice,
  };
}

function enrichLiveServices(
  busStopCode: string,
  services: BusServiceArrival[]
): BusServiceArrival[] {
  const localStop = getBusStopByCode(busStopCode);

  const enriched = services.map((svc) => {
    const localMeta = localStop?.Services.find(
      (s) => s.serviceNo.toUpperCase() === svc.ServiceNo.toUpperCase()
    );
    const destStop = svc.NextBus?.DestinationCode
      ? getBusStopByCode(svc.NextBus.DestinationCode)
      : undefined;

    const resolvedDestName =
      svc.NextBus?.DestinationName ||
      destStop?.Description ||
      localMeta?.destination ||
      (svc.NextBus?.DestinationCode
        ? `Stop ${svc.NextBus.DestinationCode}`
        : 'Terminus');

    return {
      ...svc,
      NextBus: {
        ...svc.NextBus,
        DestinationName: resolvedDestName,
      },
    };
  });

  enriched.sort((a, b) => {
    const numA = parseInt(a.ServiceNo, 10);
    const numB = parseInt(b.ServiceNo, 10);
    if (numA !== numB) return numA - numB;
    return a.ServiceNo.localeCompare(b.ServiceNo);
  });

  return enriched;
}

export async function fetchApiHealth(): Promise<ApiHealthResponse> {
  const res = await fetch('/api/health');
  if (!res.ok) {
    throw new Error(`Health check failed with status ${res.status}`);
  }
  return res.json();
}

export async function fetchBusArrivals(
  busStopCode: string,
  serviceNo?: string
): Promise<BusArrivalResponse | null> {
  const trimmedCode = busStopCode.trim();
  if (!/^\d{5}$/.test(trimmedCode)) {
    return null;
  }

  const endpoint = new URL('/api/busarrival', window.location.origin);
  endpoint.searchParams.set('BusStopCode', trimmedCode);
  if (serviceNo?.trim()) {
    endpoint.searchParams.set('ServiceNo', serviceNo.trim());
  }

  try {
    const response = await fetch(endpoint.toString());

    if (response.ok) {
      const payload = (await response.json()) as BusArrivalResponse;
      return {
        BusStopCode: payload.BusStopCode || trimmedCode,
        Services: enrichLiveServices(trimmedCode, payload.Services ?? []),
        FetchedAt: payload.FetchedAt || new Date().toISOString(),
        source: 'live',
      };
    }

    const errBody = (await response.json().catch(() => null)) as {
      code?: string;
      error?: string;
    } | null;

    if (errBody?.code === 'MISSING_API_KEY') {
      const localStop = getBusStopByCode(trimmedCode);
      if (!localStop) return null;
      return buildSimulatedArrivals(
        localStop,
        'Preview mode: set LTA_ACCOUNT_KEY on the server to switch to live DataMall v3 arrivals.'
      );
    }

    throw new Error(errBody?.error || `Arrival request failed (${response.status})`);
  } catch (err) {
    const localStop = getBusStopByCode(trimmedCode);
    if (localStop) {
      const reason =
        err instanceof Error ? err.message : 'Unable to reach /api/busarrival.';
      return buildSimulatedArrivals(
        localStop,
        `Preview fallback: ${reason}`
      );
    }
    throw err;
  }
}

export function formatMinutesUntil(isoTimestamp: string, nowMs: number): {
  label: string;
  minutes: number;
  isArriving: boolean;
  isEmpty: boolean;
} {
  if (!isoTimestamp) {
    return { label: '—', minutes: -1, isArriving: false, isEmpty: true };
  }

  const targetMs = new Date(isoTimestamp).getTime();
  if (Number.isNaN(targetMs)) {
    return { label: '—', minutes: -1, isArriving: false, isEmpty: true };
  }

  const diffSec = Math.floor((targetMs - nowMs) / 1000);
  const minutes = Math.floor(diffSec / 60);

  if (diffSec <= 59) {
    return { label: 'Arr', minutes: 0, isArriving: true, isEmpty: false };
  }
  return { label: `${minutes} min`, minutes, isArriving: false, isEmpty: false };
}

export function formatClockTime(isoTimestamp: string): string {
  if (!isoTimestamp) return '';
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-SG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}
