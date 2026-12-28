import type { Coordinates } from "@/shared/coordinates";
import type { Provider } from "@/shared/provider";
import type { RequestStatus, ServiceRequest } from "@/shared/service-request";

const MINUTE = 60_000;
const RANDOM_SEED = 1001;
const FIRST_REQUEST_NUMBER = 1001;
const MINUTES_BETWEEN_REQUESTS = 25;

export const DUBAI_AREAS: Coordinates[] = [
  { lat: 25.185, lng: 55.272 },
  { lat: 25.197, lng: 55.279 },
  { lat: 25.106, lng: 55.2 },
  { lat: 25.069, lng: 55.145 },
  { lat: 25.266, lng: 55.327 },
  { lat: 25.14, lng: 55.235 },
  { lat: 25.217, lng: 55.418 },
  { lat: 25.121, lng: 55.38 },
  { lat: 25.06, lng: 55.209 },
  { lat: 25.246, lng: 55.304 },
  { lat: 25.286, lng: 55.37 },
  { lat: 25.108, lng: 55.245 },
];

const FIRST_NAMES = ["Amina", "Daniel", "Farah", "George", "Hana", "Ivan", "Julia", "Karim"];
const LAST_NAMES = ["Abbott", "Bishara", "Costa", "Demir", "Eriksen", "Fernandes"];
const PROVIDER_NAMES = [
  "Bilal Noor",
  "Elena Petrova",
  "Marcus Webb",
  "Nadia Rahman",
  "Samuel Okoro",
  "Yusuf Aydin",
];

// Oldest first: 16 pending (P), 8 accepted (A), 16 completed (C), 8 cancelled (X).
const STATUS_PATTERN = "CCXCPCCXCPCXCCAXCPCAXCPCXCPAPCACPXPAPAPAXPPAPPPP";

const STATUS_BY_LETTER: Record<string, RequestStatus> = {
  P: "pending",
  A: "accepted",
  C: "completed",
  X: "cancelled",
};

const VERSION_BY_STATUS: Record<RequestStatus, number> = {
  pending: 1,
  accepted: 2,
  cancelled: 2,
  completed: 3,
};

// Accepted requests only go to the first four providers, so two start out available.
const BUSY_PROVIDER_COUNT = 4;

export function createSeed(now: Date): { requests: ServiceRequest[]; providers: Provider[] } {
  const random = createRandom(RANDOM_SEED);
  const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * MINUTE).toISOString();

  const providers = PROVIDER_NAMES.map((name, index): Provider => ({
    id: `PRV-0${index + 1}`,
    name,
    status: index < BUSY_PROVIDER_COUNT ? "on_job" : "available",
    location: pointNear(pick(DUBAI_AREAS, index * 2), random),
    lastLocationAt: now.toISOString(),
    version: 1,
  }));

  let acceptedCount = 0;
  const requests = Array.from(STATUS_PATTERN, (letter, index): ServiceRequest => {
    const status = STATUS_BY_LETTER[letter] ?? "pending";
    const createdMinutesAgo =
      (STATUS_PATTERN.length - index) * MINUTES_BETWEEN_REQUESTS - Math.floor(random() * 15);
    const pickupArea = Math.floor(random() * DUBAI_AREAS.length);
    const destinationArea = pickupArea + 1 + Math.floor(random() * (DUBAI_AREAS.length - 1));

    let provider: Provider | null = null;
    let minutesUntilUpdate = 0;
    if (status === "accepted") {
      provider = pick(providers, acceptedCount % BUSY_PROVIDER_COUNT);
      acceptedCount += 1;
      minutesUntilUpdate = 3 + Math.floor(random() * 6);
    } else if (status === "completed") {
      provider = pick(providers, Math.floor(random() * providers.length));
      minutesUntilUpdate = 30 + Math.floor(random() * 40);
    } else if (status === "cancelled") {
      minutesUntilUpdate = 2 + Math.floor(random() * 8);
    }

    return {
      id: `REQ-${FIRST_REQUEST_NUMBER + index}`,
      customer: `${pick(FIRST_NAMES, index)} ${pick(LAST_NAMES, Math.floor(index / FIRST_NAMES.length))}`,
      providerId: provider?.id ?? null,
      providerName: provider?.name ?? null,
      status,
      pickup: pointNear(pick(DUBAI_AREAS, pickupArea), random),
      destination: pointNear(pick(DUBAI_AREAS, destinationArea), random),
      createdAt: minutesAgo(createdMinutesAgo),
      updatedAt: minutesAgo(createdMinutesAgo - minutesUntilUpdate),
      version: VERSION_BY_STATUS[status],
    };
  });

  return { requests, providers };
}

function pick<T>(items: readonly T[], index: number): T {
  const item = items[index % items.length];
  if (item === undefined) throw new Error("Cannot pick from an empty list");
  return item;
}

function pointNear(center: Coordinates, random: () => number): Coordinates {
  const offset = () => (random() - 0.5) * 0.008;
  return {
    lat: Number((center.lat + offset()).toFixed(5)),
    lng: Number((center.lng + offset()).toFixed(5)),
  };
}

// Mulberry32. Math.random cannot be seeded, and the data must be the same on every start.
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}
