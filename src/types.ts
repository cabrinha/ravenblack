export interface Coordinate {
  x: number;
  y: number;
}

export type BuildingType = 'pub' | 'transit' | 'bank' | 'shop' | 'lair' | 'other' | 'guild';

export interface Building {
  id: string;
  type: BuildingType;
  name: string;
  coordinate: Coordinate;
}

export interface RouteStep {
  coordinate: Coordinate;
  action: 'walk' | 'transit';
  transitStation?: string;
  distanceFromStart: number;
}

export interface Route {
  steps: RouteStep[];
  totalMoves: number;
  usesTransit: boolean;
  transitStations: string[];
  description: string;
}

export interface PathfindingResult {
  walkingRoute: Route;
  transitRoute?: Route;
  recommendedRoute: Route;
}
