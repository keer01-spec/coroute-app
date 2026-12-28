export type Point = { lat: number; lng: number } | null;

export type RideLike = {
  landmarkId: string | null;
  departFrom: Date;
  departUntil: Date;
  pickup: Point;
};

export type Scores = {
  destination: number;
  time: number;
  pickup: number;
  total: number;
  pickupKm: number | null;
};

const WEIGHTS = { destination: 0.5, time: 0.3, pickup: 0.2 };
const MAX_KM = 3;

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function scoreRide(want: RideLike, ride: RideLike): Scores {
  // 1. Destination
  const destination =
    want.landmarkId && ride.landmarkId && want.landmarkId === ride.landmarkId ? 1 : 0;

  // 2. Time overlap
  const start = Math.max(want.departFrom.getTime(), ride.departFrom.getTime());
  const end = Math.min(want.departUntil.getTime(), ride.departUntil.getTime());
  const overlap = Math.max(0, end - start);
  const shorter = Math.min(
    want.departUntil.getTime() - want.departFrom.getTime(),
    ride.departUntil.getTime() - ride.departFrom.getTime()
  );
  const time = shorter > 0 ? Math.min(1, overlap / shorter) : 0;

  // 3. Pickup distance
  let pickup = 0;
  let pickupKm: number | null = null;
  if (want.pickup && ride.pickup) {
    pickupKm = haversineKm(want.pickup, ride.pickup);
    pickup = Math.max(0, 1 - pickupKm / MAX_KM);
  }

  const total =
    destination * WEIGHTS.destination + time * WEIGHTS.time + pickup * WEIGHTS.pickup;

  return { destination, time, pickup, total, pickupKm };
}