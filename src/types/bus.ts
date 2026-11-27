export type BusLoad = 'SEA' | 'SDA' | 'LSD';

export type BusType = 'SD' | 'DD' | 'BD';

export type BusOperator = 'SBST' | 'SMRT' | 'TTS' | 'GAS';

export type SingaporeRegion = 'Central' | 'East' | 'West' | 'North' | 'North-East';

export interface BusArrivalSlot {
  OriginCode: string;
  DestinationCode: string;
  DestinationName?: string;
  EstimatedArrival: string; // ISO 8601 timestamp or "" if no bus scheduled
  Latitude: string;
  Longitude: string;
  VisitNumber: string;
  Load: BusLoad | '';
  Feature: 'WAB' | '';
  Type: BusType | '';
}

export interface BusServiceArrival {
  ServiceNo: string;
  Operator: BusOperator;
  NextBus: BusArrivalSlot;
  NextBus2: BusArrivalSlot;
  NextBus3: BusArrivalSlot;
}

export interface BusArrivalResponse {
  BusStopCode: string;
  Services: BusServiceArrival[];
  FetchedAt: string;
  source?: 'live' | 'preview';
  notice?: string;
}

export interface ApiHealthResponse {
  status: string;
  service: string;
  ltaKeyConfigured: boolean;
  upstream: string;
  timestamp: string;
}

export interface BusStopServiceMeta {
  serviceNo: string;
  operator: BusOperator;
  destination: string;
  headwayMins: number;
}

export interface BusStop {
  BusStopCode: string;
  RoadName: string;
  Description: string;
  Region: SingaporeRegion;
  Latitude: number;
  Longitude: number;
  NearbyMrt?: string;
  Services: BusStopServiceMeta[];
}

export interface FavoriteStopItem {
  busStopCode: string;
  nickname?: string;
  addedAt: number;
}

export type ActiveView = 'arrivals' | 'favorites' | 'directory' | 'api-guide';
