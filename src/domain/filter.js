// Pure filter logic. No DOM, no state, no Node-only APIs.
// Rule (architecture 8.1): property types OR, amenities AND ("must have all"), groups AND.

import { AMENITY_OPTIONS, PROPERTY_TYPE_OPTIONS } from '../data/accommodations.js';

const DEFAULT_OPTION_LISTS = Object.freeze({
  amenities: AMENITY_OPTIONS,
  propertyTypes: PROPERTY_TYPE_OPTIONS,
});

/**
 * Convert any iterable of ids into a Set of whitelisted ids.
 * Unknown ids and non-iterables are dropped silently (never thrown, never echoed).
 * @param {unknown} values
 * @param {ReadonlyArray<{id: string}>} options
 * @returns {Set<string>}
 */
function sanitizeGroup(values, options) {
  const allowed = new Set(options.map((o) => o.id));
  const result = new Set();
  if (values == null || typeof values === 'string' || typeof values[Symbol.iterator] !== 'function') {
    return result;
  }
  for (const v of values) {
    if (typeof v === 'string' && allowed.has(v)) result.add(v);
  }
  return result;
}

/**
 * @param {unknown} selection  {amenities, propertyTypes}, each any iterable of ids
 * @param {{amenities: ReadonlyArray<{id: string}>, propertyTypes: ReadonlyArray<{id: string}>}} [optionLists]
 * @returns {{amenities: Set<string>, propertyTypes: Set<string>}}
 */
export function sanitizeSelection(selection, optionLists = DEFAULT_OPTION_LISTS) {
  const sel = selection !== null && typeof selection === 'object' ? selection : {};
  return {
    amenities: sanitizeGroup(sel.amenities, optionLists.amenities),
    propertyTypes: sanitizeGroup(sel.propertyTypes, optionLists.propertyTypes),
  };
}

/**
 * Return a new array of the accommodations matching the selection.
 * The selection is sanitized first (unknown ids dropped), so malformed input never throws.
 * Source order is preserved; inputs are not mutated.
 * @param {ReadonlyArray<{propertyType: string, amenities: ReadonlyArray<string>}>} accommodations
 * @param {unknown} selection  {amenities, propertyTypes}, each any iterable of ids
 * @param {{amenities: ReadonlyArray<{id: string}>, propertyTypes: ReadonlyArray<{id: string}>}} [optionLists]
 */
export function filterAccommodations(accommodations, selection, optionLists = DEFAULT_OPTION_LISTS) {
  if (!Array.isArray(accommodations)) return [];
  const { amenities, propertyTypes } = sanitizeSelection(selection, optionLists);
  return accommodations.filter((a) => {
    const typeOk = propertyTypes.size === 0 || propertyTypes.has(a.propertyType);
    const amenityOk = amenities.size === 0 || [...amenities].every((id) => a.amenities.includes(id));
    return typeOk && amenityOk;
  });
}
