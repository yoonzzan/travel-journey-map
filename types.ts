export enum TransportType {
  AIR = 'AIR',
  TRAIN = 'TRAIN',
  BUS = 'BUS',
  SHIP = 'SHIP',
  WALK = 'WALK',
}

export enum StayType {
  IN = 'IN',
  STAY = 'STAY',
  OUT = 'OUT',
}

export interface ItineraryInput {
  id: string;
  cityName: string;
  transport: TransportType;
  duration: string;
  isStay: StayType;
}

export interface GeocodedCity {
  cityNameKor: string; // 한글 도시명
  cityNameEn: string;  // 영문 도시명
  transport: TransportType;
  duration: string;
  isStay: StayType;
  coordinates: {
    lat: number;
    lng: number;
  };
  country?: string;
  x?: number;
  y?: number;
}

export interface ProcessedResponse {
  itinerary: ItineraryInput[];
}

// --- New Types for Flexible Timeline ---

export type TimelineItemType = 'CITY' | 'MOVE';

export interface TimelineItem {
  id: string;
  type: TimelineItemType;
  // City specific
  cityName?: string;
  isStay?: StayType;
  // Move specific
  transport?: TransportType;
  duration?: string;
}