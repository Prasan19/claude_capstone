import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCOMMODATIONS, AMENITY_OPTIONS, PROPERTY_TYPE_OPTIONS, NO_RESULT_SELECTION,
} from '../src/data/accommodations.js';
import { filterAccommodations } from '../src/domain/filter.js';

const amenityIds = AMENITY_OPTIONS.map((o) => o.id);
const typeIds = PROPERTY_TYPE_OPTIONS.map((o) => o.id);
const has = (a, id) => a.amenities.includes(id);

test('DT-01 unique non-empty ids and non-empty names', () => {
  const ids = ACCOMMODATIONS.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const a of ACCOMMODATIONS) {
    assert.ok(typeof a.id === 'string' && a.id.length > 0);
    assert.ok(typeof a.name === 'string' && a.name.trim().length > 0);
  }
});

test('DT-02 property type and amenities are valid, no duplicates, array type', () => {
  for (const a of ACCOMMODATIONS) {
    assert.ok(typeIds.includes(a.propertyType), a.id);
    assert.ok(Array.isArray(a.amenities), a.id);
    assert.equal(new Set(a.amenities).size, a.amenities.length, a.id);
    for (const am of a.amenities) assert.ok(amenityIds.includes(am), a.id);
  }
});

test('DT-03 hotel and villa present; records with and without each amenity', () => {
  for (const t of typeIds) assert.ok(ACCOMMODATIONS.some((a) => a.propertyType === t), t);
  for (const am of amenityIds) {
    assert.ok(ACCOMMODATIONS.some((a) => has(a, am)), `with ${am}`);
    assert.ok(ACCOMMODATIONS.some((a) => !has(a, am)), `without ${am}`);
  }
});

test('DT-04 all four amenity combinations are present', () => {
  const onlyWifi = ACCOMMODATIONS.some((a) => has(a, 'wifi') && !has(a, 'breakfast'));
  const onlyBreakfast = ACCOMMODATIONS.some((a) => !has(a, 'wifi') && has(a, 'breakfast'));
  const both = ACCOMMODATIONS.some((a) => has(a, 'wifi') && has(a, 'breakfast'));
  const neither = ACCOMMODATIONS.some((a) => !has(a, 'wifi') && !has(a, 'breakfast'));
  assert.deepEqual([onlyWifi, onlyBreakfast, both, neither], [true, true, true, true]);
});

test('DT-05 for each type, at least one record lacks an amenity', () => {
  for (const t of typeIds) {
    assert.ok(
      ACCOMMODATIONS.some((a) => a.propertyType === t && amenityIds.some((am) => !has(a, am))),
      t,
    );
  }
});

test('DT-06 NO_RESULT_SELECTION yields an empty list via the production filter', () => {
  assert.deepEqual(filterAccommodations(ACCOMMODATIONS, NO_RESULT_SELECTION), []);
});

test('DT-07 independent oracle: AND for both amenities differs from OR', () => {
  const and = ACCOMMODATIONS.filter((a) => has(a, 'wifi') && has(a, 'breakfast'));
  const or = ACCOMMODATIONS.filter((a) => has(a, 'wifi') || has(a, 'breakfast'));
  assert.ok(and.length > 0);
  assert.ok(or.length > and.length);
  // production filter must agree with AND, not OR
  const prod = filterAccommodations(ACCOMMODATIONS, { amenities: ['wifi', 'breakfast'] });
  assert.deepEqual(prod.map((a) => a.id), and.map((a) => a.id));
});

test('DT-08 option ids/labels, markup-free names, record count 8 to 12', () => {
  assert.deepEqual(
    AMENITY_OPTIONS.map((o) => [o.id, o.label]),
    [['wifi', 'Free Wi-Fi'], ['breakfast', 'Breakfast Included']],
  );
  assert.deepEqual(
    PROPERTY_TYPE_OPTIONS.map((o) => [o.id, o.label]),
    [['hotel', 'Hotel'], ['villa', 'Villa']],
  );
  for (const a of ACCOMMODATIONS) assert.doesNotMatch(a.name, /[<>]/);
  assert.ok(ACCOMMODATIONS.length >= 8 && ACCOMMODATIONS.length <= 12);
});
