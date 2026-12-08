// Renders result cards, the empty state and the live status text. No matching logic.

import { AMENITY_OPTIONS, PROPERTY_TYPE_OPTIONS } from '../data/accommodations.js';

const EMPTY_MESSAGE = 'No accommodations match your filters. Use Reset filters to clear them.';
const NO_AMENITIES_TEXT = 'No amenities listed';

function labelFor(options, id) {
  const found = options.find((o) => o.id === id);
  return found ? found.label : id;
}

function createCard(item) {
  const li = document.createElement('li');
  li.className = 'result-card';
  li.dataset.id = item.id;

  const name = document.createElement('h3');
  name.className = 'result-name';
  name.textContent = item.name;

  const type = document.createElement('p');
  type.className = 'result-type';
  type.textContent = `Property type: ${labelFor(PROPERTY_TYPE_OPTIONS, item.propertyType)}`;

  const amenities = document.createElement('p');
  amenities.className = 'result-amenities';
  const labels = item.amenities.map((id) => labelFor(AMENITY_OPTIONS, id));
  amenities.textContent = `Amenities: ${labels.length ? labels.join(', ') : NO_AMENITIES_TEXT}`;

  li.append(name, type, amenities);
  return li;
}

/**
 * @param {{list: HTMLElement, empty: HTMLElement, status: HTMLElement}} els
 * @param {ReadonlyArray<object>} items
 */
export function renderResults({ list, empty, status }, items) {
  list.replaceChildren(...items.map(createCard));
  if (items.length === 0) {
    empty.textContent = EMPTY_MESSAGE;
    empty.hidden = false;
    status.textContent = EMPTY_MESSAGE;
  } else {
    empty.textContent = '';
    empty.hidden = true;
    status.textContent = `${items.length} ${items.length === 1 ? 'accommodation' : 'accommodations'} found`;
  }
}

/** Show a generic error (no stack trace, no internal detail). */
export function renderError({ list, empty, status }, message) {
  list.replaceChildren();
  empty.hidden = true;
  status.textContent = message;
}
