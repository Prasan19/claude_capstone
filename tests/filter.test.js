import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCOMMODATIONS, AMENITY_OPTIONS, PROPERTY_TYPE_OPTIONS, NO_RESULT_SELECTION,
} from '../src/data/accommodations.js';
import { filterAccommodations, sanitizeSelection } from '../src/domain/filter.js';

const ids = (list) => list.map((a) => a.id);
const has = (a, id) => a.amenities.includes(id);

// Independent oracle (written separately from production code).
function oracle(list, { amenities = [], propertyTypes = [] }) {
  return list.filter((a) => {
    const t = propertyTypes.length === 0 || propertyTypes.includes(a.propertyType);
    const am = amenities.every((x) => a.amenities.includes(x));
    return t && am;
  });
}

function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    Object.values(o).forEach(deepFreeze);
  }
  return o;
}

test('UT-01 empty selection returns all records in the same order', () => {
  const r = filterAccommodations(ACCOMMODATIONS, { amenities: [], propertyTypes: [] });
  assert.deepEqual(ids(r), ids(ACCOMMODATIONS));
  assert.notEqual(r, ACCOMMODATIONS);
});

test('UT-02 one amenity returns only records having it', () => {
  for (const am of ['wifi', 'breakfast']) {
    const r = filterAccommodations(ACCOMMODATIONS, { amenities: [am] });
    assert.ok(r.length > 0);
    assert.ok(r.every((a) => has(a, am)));
    assert.equal(r.length, ACCOMMODATIONS.filter((a) => has(a, am)).length);
  }
});

test('UT-03 one property type returns only that type', () => {
  const r = filterAccommodations(ACCOMMODATIONS, { propertyTypes: ['hotel'] });
  assert.ok(r.length > 0 && r.every((a) => a.propertyType === 'hotel'));
});

test('UT-04 Hotel + Villa returns both types (OR within group)', () => {
  const r = filterAccommodations(ACCOMMODATIONS, { propertyTypes: ['hotel', 'villa'] });
  assert.equal(r.length, ACCOMMODATIONS.length);
  assert.ok(r.some((a) => a.propertyType === 'hotel') && r.some((a) => a.propertyType === 'villa'));
});

test('UT-05 Wi-Fi + Breakfast returns only records with both (AND, not OR)', () => {
  const r = filterAccommodations(ACCOMMODATIONS, { amenities: ['wifi', 'breakfast'] });
  assert.ok(r.length > 0);
  assert.ok(r.every((a) => has(a, 'wifi') && has(a, 'breakfast')));
  assert.ok(r.length < ACCOMMODATIONS.filter((a) => has(a, 'wifi') || has(a, 'breakfast')).length);
});

test('UT-06 Wi-Fi + Villa returns only Villas with Wi-Fi (groups AND)', () => {
  const r = filterAccommodations(ACCOMMODATIONS, { amenities: ['wifi'], propertyTypes: ['villa'] });
  assert.ok(r.length > 0);
  assert.ok(r.every((a) => a.propertyType === 'villa' && has(a, 'wifi')));
});

test('UT-07 NO_RESULT_SELECTION returns an empty array', () => {
  assert.deepEqual(filterAccommodations(ACCOMMODATIONS, NO_RESULT_SELECTION), []);
});

test('UT-08 unknown ids are ignored, not turned into requirements', () => {
  const base = filterAccommodations(ACCOMMODATIONS, { amenities: ['wifi'] });
  const withUnknown = filterAccommodations(ACCOMMODATIONS, { amenities: ['wifi', 'pool'], propertyTypes: ['castle'] });
  assert.deepEqual(ids(withUnknown), ids(base));
  const allUnknown = filterAccommodations(ACCOMMODATIONS, { amenities: ['pool'], propertyTypes: ['castle'] });
  assert.deepEqual(ids(allUnknown), ids(ACCOMMODATIONS));
});

test('UT-09 inputs are not mutated (deep-frozen inputs)', () => {
  const list = deepFreeze(structuredClone(ACCOMMODATIONS));
  const sel = deepFreeze({ amenities: ['wifi', 'breakfast'], propertyTypes: ['hotel'] });
  assert.doesNotThrow(() => filterAccommodations(list, sel));
  assert.equal(list.length, ACCOMMODATIONS.length);
});

test('UT-10 result order equals source order', () => {
  const r = filterAccommodations(ACCOMMODATIONS, { amenities: ['wifi'] });
  const expected = ids(ACCOMMODATIONS).filter((id) => r.some((a) => a.id === id));
  assert.deepEqual(ids(r), expected);
});

test('UT-11 monotonicity: more amenities never enlarge, more types never shrink', () => {
  const one = filterAccommodations(ACCOMMODATIONS, { amenities: ['wifi'] });
  const two = filterAccommodations(ACCOMMODATIONS, { amenities: ['wifi', 'breakfast'] });
  assert.ok(ids(two).every((id) => ids(one).includes(id)));
  const t1 = filterAccommodations(ACCOMMODATIONS, { propertyTypes: ['hotel'] });
  const t2 = filterAccommodations(ACCOMMODATIONS, { propertyTypes: ['hotel', 'villa'] });
  assert.ok(ids(t1).every((id) => ids(t2).includes(id)));
});

test('UT-12 exhaustive oracle over all 16 selections', () => {
  const keys = [['amenities', 'wifi'], ['amenities', 'breakfast'], ['propertyTypes', 'hotel'], ['propertyTypes', 'villa']];
  for (let mask = 0; mask < 16; mask += 1) {
    const sel = { amenities: [], propertyTypes: [] };
    keys.forEach(([g, id], i) => { if (mask & (1 << i)) sel[g].push(id); });
    const actual = ids(filterAccommodations(ACCOMMODATIONS, sel));
    assert.deepEqual(actual, ids(oracle(ACCOMMODATIONS, sel)), JSON.stringify(sel));
  }
});

test('UT-13 timing: sample set and 5000-record list filter well under 200 ms', () => {
  const big = Array.from({ length: 5000 }, (_, i) => ({
    id: `x${i}`, name: `N${i}`, propertyType: i % 2 ? 'hotel' : 'villa',
    amenities: i % 3 === 0 ? ['wifi', 'breakfast'] : ['wifi'],
  }));
  const sel = { amenities: ['wifi', 'breakfast'], propertyTypes: ['hotel', 'villa'] };
  let t = performance.now();
  filterAccommodations(ACCOMMODATIONS, sel);
  assert.ok(performance.now() - t < 200);
  t = performance.now();
  filterAccommodations(big, sel);
  assert.ok(performance.now() - t < 200, 'threshold 200 ms (NFR-01)');
});

test('UT-14 malformed input does not throw and returns a sane result', () => {
  const bad = [null, undefined, 'wifi', 42, {}, { amenities: 'wifi' }, { amenities: 5, propertyTypes: {} },
    { amenities: ['<img src=x onerror=alert(1)>'] }, { amenities: [null, 1, {}] }, [], () => {}];
  for (const sel of bad) {
    let r;
    assert.doesNotThrow(() => { r = filterAccommodations(ACCOMMODATIONS, sel); }, String(sel));
    assert.deepEqual(ids(r), ids(ACCOMMODATIONS));
  }
  assert.deepEqual(filterAccommodations(null, {}), []);
  const s = sanitizeSelection({ amenities: new Set(['wifi', 'x']) }, { amenities: AMENITY_OPTIONS, propertyTypes: PROPERTY_TYPE_OPTIONS });
  assert.deepEqual([...s.amenities], ['wifi']);
});

test('UT-15 AND rule differs from the OR oracle on sample data', () => {
  const andRes = ids(filterAccommodations(ACCOMMODATIONS, { amenities: ['wifi', 'breakfast'] }));
  const orRes = ids(ACCOMMODATIONS.filter((a) => has(a, 'wifi') || has(a, 'breakfast')));
  assert.notDeepEqual(andRes, orRes);
});
