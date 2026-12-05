import { BANKS, TRANSIT_STATIONS } from './city.js';
import type { Building, Coordinate, PathfindingResult, Route, RouteStep } from './types.js';

/** Chebyshev distance between two points (diagonal movement allowed). */
export function chebyshevDistance(a: Coordinate, b: Coordinate): number {
  return Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
}

/** Alias matching city-crawler's calculateDistance helper. */
export const calculateDistance = chebyshevDistance;

/** Manhattan distance between two points. */
export function manhattanDistance(a: Coordinate, b: Coordinate): number {
  return Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
}

/** Alias matching city-crawler's calculateManhattanDistance helper. */
export const calculateManhattanDistance = manhattanDistance;

/** Find the nearest building in a list using Chebyshev distance. */
export function nearestBuilding<T extends Building>(
  coord: Coordinate,
  buildings: readonly T[],
): { building: T; distance: number } {
  let best = buildings[0];
  let bestDist = chebyshevDistance(coord, best.coordinate);
  for (let i = 1; i < buildings.length; i++) {
    const d = chebyshevDistance(coord, buildings[i].coordinate);
    if (d < bestDist) {
      bestDist = d;
      best = buildings[i];
    }
  }
  return { building: best, distance: bestDist };
}

/** Find the nearest $BANK$ coordinate to (x, y) using Chebyshev distance. */
export function nearestBank(x: number, y: number): Coordinate {
  return nearestBuilding({ x, y }, BANKS).building.coordinate;
}

/** Find a walking route between two points. */
export function findWalkingRoute(start: Coordinate, destination: Coordinate): Route {
  const totalMoves = chebyshevDistance(start, destination);
  const steps: RouteStep[] = [
    { coordinate: start, action: 'walk', distanceFromStart: 0 },
    { coordinate: destination, action: 'walk', distanceFromStart: totalMoves },
  ];
  return {
    steps,
    totalMoves,
    usesTransit: false,
    transitStations: [],
    description: `Walk directly from (${start.x},${start.y}) to (${destination.x},${destination.y})`,
  };
}

/** Find the optimal transit route between two points, or undefined if same station. */
export function findTransitRoute(start: Coordinate, destination: Coordinate): Route | undefined {
  const startStation = nearestBuilding(start, TRANSIT_STATIONS);
  const endStation = nearestBuilding(destination, TRANSIT_STATIONS);

  if (startStation.building.id === endStation.building.id) {
    return undefined;
  }

  const transitMoves = 1;
  const totalMoves = startStation.distance + transitMoves + endStation.distance;

  const steps: RouteStep[] = [
    { coordinate: start, action: 'walk', distanceFromStart: 0 },
    { coordinate: startStation.building.coordinate, action: 'walk', distanceFromStart: startStation.distance },
    {
      coordinate: endStation.building.coordinate,
      action: 'transit',
      transitStation: endStation.building.name,
      distanceFromStart: startStation.distance + transitMoves,
    },
    { coordinate: destination, action: 'walk', distanceFromStart: totalMoves },
  ];

  return {
    steps,
    totalMoves,
    usesTransit: true,
    transitStations: [startStation.building.name, endStation.building.name],
    description: `Walk to ${startStation.building.name}, transit to ${endStation.building.name}, then walk to destination`,
  };
}

/** Compare walking vs transit and return the recommended route. */
export function findOptimalRoute(start: Coordinate, destination: Coordinate): PathfindingResult {
  const walkingRoute = findWalkingRoute(start, destination);
  const transitRoute = findTransitRoute(start, destination);
  const recommendedRoute =
    transitRoute && transitRoute.totalMoves < walkingRoute.totalMoves ? transitRoute : walkingRoute;

  return { walkingRoute, transitRoute, recommendedRoute };
}
