type ScreenPoint = { x: number; y: number };

/** Groups items that would cover each other on the map. An item far from the others is alone. */
export function groupNearby<T>(
  items: T[],
  screenPoint: (item: T) => ScreenPoint,
  maxDistance: number,
): T[][] {
  const groups: { center: ScreenPoint; items: T[] }[] = [];
  for (const item of items) {
    const point = screenPoint(item);
    const nearby = groups.find(
      ({ center }) => Math.hypot(center.x - point.x, center.y - point.y) < maxDistance,
    );
    if (nearby) nearby.items.push(item);
    else groups.push({ center: point, items: [item] });
  }
  return groups.map((group) => group.items);
}
