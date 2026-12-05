import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BANKS,
  CITY_SIZE,
  STREET_NAMES,
  TRANSIT_STATIONS,
  chebyshevDistance,
  findOptimalRoute,
  getBuildingAt,
  getDistanceScore,
  locationName,
  nearestBank,
} from '../src/index.js';

describe('ravenblack city & navigation', () => {
  it('exports 100 streets, 198 banks, and 9 transit stations', () => {
    assert.equal(CITY_SIZE, 200);
    assert.equal(STREET_NAMES.length, 100);
    assert.equal(BANKS.length, 198);
    assert.equal(TRANSIT_STATIONS.length, 9);
  });

  it('formats live HTML location names', () => {
    assert.equal(locationName(199, 3), 'Zestless & 2nd (199,3)');
    assert.equal(locationName(1, 1), 'Aardvark & 1st (1,1)');
    assert.equal(locationName(2, 3), 'Aardvark–Alder @ 2nd (2,3)');
  });

  it('finds nearest bank and bank distance score', () => {
    const bank = nearestBank(174, 27);
    assert.ok(chebyshevDistance({ x: 174, y: 27 }, bank) <= 25);
    assert.equal(getDistanceScore(3, 165), 0);
    assert.ok(getDistanceScore(100, 100) > 0);
  });

  it('looks up buildings and finds transit routes', () => {
    assert.equal(getBuildingAt(51, 51)?.name, 'Calliope Station');
    const route = findOptimalRoute({ x: 51, y: 51 }, { x: 151, y: 151 });
    assert.equal(route.recommendedRoute.usesTransit, true);
    assert.equal(route.recommendedRoute.totalMoves, 1);
  });
});
