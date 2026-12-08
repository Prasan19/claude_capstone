// Sample data and option definitions. All records are synthetic.
// Option lists drive both UI rendering and selection validation.

/** @typedef {{id: string, label: string}} Option */
/** @typedef {{id: string, name: string, propertyType: string, amenities: string[]}} Accommodation */

/** @type {ReadonlyArray<Option>} */
export const AMENITY_OPTIONS = Object.freeze([
  Object.freeze({ id: 'wifi', label: 'Free Wi-Fi' }),
  Object.freeze({ id: 'breakfast', label: 'Breakfast Included' }),
]);

/** @type {ReadonlyArray<Option>} */
export const PROPERTY_TYPE_OPTIONS = Object.freeze([
  Object.freeze({ id: 'hotel', label: 'Hotel' }),
  Object.freeze({ id: 'villa', label: 'Villa' }),
]);

/** @type {ReadonlyArray<Accommodation>} */
export const ACCOMMODATIONS = Object.freeze([
  { id: 'a01', name: 'Harbor View Hotel', propertyType: 'hotel', amenities: ['wifi', 'breakfast'] },
  { id: 'a02', name: 'Central Plaza Hotel', propertyType: 'hotel', amenities: ['wifi'] },
  { id: 'a03', name: 'Morning Glory Hotel', propertyType: 'hotel', amenities: ['breakfast'] },
  { id: 'a04', name: 'Budget Stay Hotel', propertyType: 'hotel', amenities: [] },
  { id: 'a05', name: 'Skyline Grand Hotel', propertyType: 'hotel', amenities: ['wifi', 'breakfast'] },
  { id: 'a06', name: 'Sunset Cove Villa', propertyType: 'villa', amenities: ['wifi'] },
  { id: 'a07', name: 'Olive Grove Villa', propertyType: 'villa', amenities: ['breakfast'] },
  { id: 'a08', name: 'Quiet Pines Villa', propertyType: 'villa', amenities: [] },
  { id: 'a09', name: 'Lakeside Retreat Villa', propertyType: 'villa', amenities: ['wifi'] },
  { id: 'a10', name: 'Stone Terrace Villa', propertyType: 'villa', amenities: [] },
].map((a) => Object.freeze({ ...a, amenities: Object.freeze([...a.amenities]) })));

/**
 * A selection that yields no results under the approved rule
 * (amenities AND, property types OR, groups AND): Villa + Free Wi-Fi + Breakfast Included.
 * No sample Villa offers both amenities. Used by tests for the empty state (FR-08).
 */
export const NO_RESULT_SELECTION = Object.freeze({
  amenities: Object.freeze(['wifi', 'breakfast']),
  propertyTypes: Object.freeze(['villa']),
});
