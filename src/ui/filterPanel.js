// Renders the filter groups and the reset button. Keeps no selection state:
// checked state is always set from the selection passed in (controlled style).
// DOM nodes are built once and updated in place, so keyboard focus is never lost.

const built = new WeakMap();

function buildGroup(groupKey, legendText, options, handlers) {
  const fieldset = document.createElement('fieldset');
  fieldset.className = 'filter-group';
  fieldset.dataset.group = groupKey;
  const legend = document.createElement('legend');
  legend.textContent = legendText;
  fieldset.append(legend);

  const inputs = new Map();
  for (const opt of options) {
    const label = document.createElement('label');
    label.className = 'filter-option';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = groupKey;
    input.value = opt.id;
    input.addEventListener('change', () => handlers.current.onToggle(groupKey, opt.id, input.checked));
    const text = document.createElement('span');
    text.className = 'option-text';
    text.textContent = opt.label;
    label.append(input, text);
    fieldset.append(label);
    inputs.set(opt.id, { input, label });
  }
  return { fieldset, inputs };
}

/**
 * @param {HTMLElement} container
 * @param {{amenities: ReadonlyArray<{id:string,label:string}>, propertyTypes: ReadonlyArray<{id:string,label:string}>}} options
 * @param {{amenities: Set<string>, propertyTypes: Set<string>}} selection
 * @param {{onToggle: (group: string, id: string, checked: boolean) => void, onReset: () => void}} handlers
 */
export function renderFilterPanel(container, options, selection, handlers) {
  let state = built.get(container);
  if (!state) {
    state = { handlers: { current: handlers }, groups: {} };
    const defs = [
      ['amenities', 'Amenities', options.amenities],
      ['propertyTypes', 'Property Type', options.propertyTypes],
    ];
    for (const [key, legend, opts] of defs) {
      const g = buildGroup(key, legend, opts, state.handlers);
      state.groups[key] = g.inputs;
      container.append(g.fieldset);
    }
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'reset-button';
    reset.textContent = 'Reset filters';
    reset.addEventListener('click', () => state.handlers.current.onReset());
    container.append(reset);
    built.set(container, state);
  }
  state.handlers.current = handlers;

  for (const key of Object.keys(state.groups)) {
    for (const [id, { input, label }] of state.groups[key]) {
      const checked = selection[key].has(id);
      input.checked = checked;
      label.classList.toggle('is-selected', checked);
    }
  }
}
