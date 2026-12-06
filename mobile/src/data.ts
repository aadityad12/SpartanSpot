import { garages, garageSummary } from './mock/garages';
import { colors } from './theme';
import { parkingLocations, projectCoordinate, type Coordinate } from './maps/geography';

export type ParkingLot = {
  id: string;
  name: string;
  subtitle: string;
  available: number;
  total: number;
  unknown: number;
  walkMinutes: number | null;
  permit: string;
  tags: string[];
  mapX: number;
  mapY: number;
  destination: string | null;
  updatedAt: string | null;
  location?: Coordinate | null;
};

export type ParkingFeed = {
  mode: 'demo' | 'live';
  updatedAt: string | null;
  lots: ParkingLot[];
<<<<<<< HEAD
  // Individual spaces are included by the real camera feed for the demo lot.
  spaces?: LiveSpace[];
};

export type LiveSpace = {
  spot_id: string;
  status: 'available' | 'occupied' | 'reserved' | 'disconnected';
};

// Derived from the shared garage data so Find-tab counts always match garage details.
// The tabletop demo lot has no real campus coordinate, so it is listed below
// but intentionally does not appear as a geographic map pin.
const demoLots: ParkingLot[] = garages.map(garage => {
  const summary = garageSummary(garage.id);
  const location = parkingLocations[garage.id] ?? null;
  const point = location
    ? projectCoordinate(location, location.area)
    : { x: 0.65, y: 0.45 };
=======
};

// Derived from the shared garage data so Find-tab counts always match garage details.
const demoLots: ParkingLot[] = garages.map(garage => {
  const summary = garageSummary(garage.id);
  const point = projectCoordinate(garage.location, parkingLocations[garage.id].area);
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
  return {
    id: garage.id,
    name: garage.name,
    subtitle: `${garage.levels === 1 ? 'Surface lot' : `${garage.levels} levels`} · ${garage.address}`,
    available: summary.available,
    total: summary.total,
    unknown: 0,
<<<<<<< HEAD
    walkMinutes: location ? garage.walkMinutes : null,
=======
    walkMinutes: garage.walkMinutes,
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
    permit: garage.permits.join(' & '),
    tags: garage.amenities,
    mapX: point.x * 100,
    mapY: point.y * 100,
    destination: `${garage.name}, ${garage.address}, San Jose, CA`,
<<<<<<< HEAD
    location,
=======
    location: garage.location,
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
    updatedAt: null,
  };
});

export const demoFeed: ParkingFeed = {
  mode: 'demo',
  updatedAt: null,
  lots: demoLots,
<<<<<<< HEAD
  spaces: [1, 2, 3, 4].map(number => ({
    spot_id: `A${number}`,
    status: 'available' as const,
  })),
=======
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
};

function isLot(value: unknown): value is ParkingLot {
  if (!value || typeof value !== 'object') return false;
  const lot = value as ParkingLot;
  return typeof lot.id === 'string' && typeof lot.name === 'string'
    && typeof lot.subtitle === 'string' && typeof lot.permit === 'string'
    && [lot.available, lot.total, lot.unknown, lot.mapX, lot.mapY].every(Number.isFinite)
    && lot.available >= 0 && lot.total >= 0 && lot.unknown >= 0
    && lot.available + lot.unknown <= lot.total
    && lot.mapX >= 0 && lot.mapX <= 100 && lot.mapY >= 0 && lot.mapY <= 100
    && (lot.walkMinutes === null || (Number.isFinite(lot.walkMinutes) && lot.walkMinutes >= 0))
    && Array.isArray(lot.tags) && lot.tags.every(tag => typeof tag === 'string')
    && (lot.destination === null || typeof lot.destination === 'string')
    && (lot.location == null || (typeof lot.location === 'object'
      && Number.isFinite(lot.location.latitude) && Math.abs(lot.location.latitude) <= 90
      && Number.isFinite(lot.location.longitude) && Math.abs(lot.location.longitude) <= 180))
    && (lot.updatedAt === null || (typeof lot.updatedAt === 'string' && Number.isFinite(Date.parse(lot.updatedAt))));
}

export async function fetchParkingFeed(baseUrl: string): Promise<ParkingFeed> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/api/spaces`, { signal: controller.signal });
    if (!response.ok) throw new Error(`Parking server returned ${response.status}`);
    const feed = await response.json();
    if (feed.mode !== 'live' || !Array.isArray(feed.lots) || !feed.lots.every(isLot)
      || !(feed.updatedAt === null || (typeof feed.updatedAt === 'string' && Number.isFinite(Date.parse(feed.updatedAt))))
<<<<<<< HEAD
      || new Set(feed.lots.map((lot: ParkingLot) => lot.id)).size !== feed.lots.length
      || !Array.isArray(feed.spaces)
      || !feed.spaces.every((space: LiveSpace) => typeof space.spot_id === 'string'
        && ['available', 'occupied', 'reserved', 'disconnected'].includes(space.status))) {
=======
      || new Set(feed.lots.map((lot: ParkingLot) => lot.id)).size !== feed.lots.length) {
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
      throw new Error('The parking server returned an invalid response.');
    }
    return feed;
  } finally {
    clearTimeout(timeout);
  }
}

export function availability(lot: ParkingLot, stale = false) {
  if (stale || !lot.total || lot.unknown === lot.total) return { label: 'No current data', color: colors.muted };
  if (lot.available === 0) return { label: lot.unknown ? 'Availability unknown' : 'Full', color: colors.occupied };
  if (lot.available / lot.total < 0.12) return { label: 'Filling up', color: colors.amber };
  return { label: 'Spots available', color: colors.available };
}
