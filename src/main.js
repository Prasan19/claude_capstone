// Composition root and the single holder of selection state (source of truth).

import {
  ACCOMMODATIONS, AMENITY_OPTIONS, PROPERTY_TYPE_OPTIONS,
} from './data/accommodations.js';
import { filterAccommodations } from './domain/filter.js';
import { renderFilterPanel } from './ui/filterPanel.js';
import { renderResults, renderError } from './ui/resultsList.js';

const GENERIC_ERROR = 'Unable to display accommodations';
const OPTIONS = { amenities: AMENITY_OPTIONS, propertyTypes: PROPERTY_TYPE_OPTIONS };

function logDiagnostic(message) {
  // Diagnostics go to the console only; no stack trace is shown in the page.
  console.error(`[accommodation-search] ${message}`);
}

function findElements() {
  const els = {
    filterArea: document.getElementById('filter-area'),
    list: document.getElementById('results-list'),
    empty: document.getElementById('empty-state'),
    status: document.getElementById('status'),
  };
  const missing = Object.entries(els).filter(([, v]) => !v).map(([k]) => k);
  return { els, missing };
}

function dataIsValid() {
  return Array.isArray(ACCOMMODATIONS)
    && Array.isArray(AMENITY_OPTIONS)
    && Array.isArray(PROPERTY_TYPE_OPTIONS)
    && ACCOMMODATIONS.every((a) => a && typeof a.id === 'string' && typeof a.name === 'string'
      && typeof a.propertyType === 'string' && Array.isArray(a.amenities));
}

function init() {
  const { els, missing } = findElements();
  if (missing.length > 0) {
    logDiagnostic(`Missing page elements: ${missing.join(', ')}`);
    if (els.status) els.status.textContent = GENERIC_ERROR;
    return;
  }
  if (!dataIsValid()) {
    logDiagnostic('Accommodation data failed validation');
    renderError(els, GENERIC_ERROR);
    return;
  }

  // Single source of truth for the current selection.
  const selection = { amenities: new Set(), propertyTypes: new Set() };

  const handlers = {
    onToggle(group, id, checked) {
      if (!(group in selection)) return;
      if (checked) selection[group].add(id); else selection[group].delete(id);
      update();
    },
    onReset() {
      selection.amenities.clear();
      selection.propertyTypes.clear();
      update();
    },
  };

  function update() {
    try {
      const results = filterAccommodations(ACCOMMODATIONS, selection, OPTIONS);
      renderResults(els, results);
      renderFilterPanel(els.filterArea, OPTIONS, selection, handlers);
    } catch (e) {
      logDiagnostic(`Update failed: ${e && e.message}`);
      els.status.textContent = GENERIC_ERROR;
      try { renderFilterPanel(els.filterArea, OPTIONS, selection, handlers); } catch { /* keep previous results */ }
    }
  }

  update();
}

init();
