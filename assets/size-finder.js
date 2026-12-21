/**
 * PSN Find My Size: live height/weight recommendation, unit conversion,
 * local preference memory, and one-click size selection.
 */
(function () {
  if (window.__sizeFinderInit) return;
  window.__sizeFinderInit = true;

  const CATEGORY_LABELS = {
    jacket: 'SKI JACKET',
    pants: 'SKI PANTS & JUMPSUIT',
    base: 'BASE LAYER',
    glove: 'SKI GLOVES',
  };

  const CATEGORY_NOTES = {
    jacket: 'For a fuller bust, broader shoulders, or thicker mid-layers, consider sizing up.',
    pants: 'For fuller hips or thighs, consider sizing up for added comfort and mobility.',
    base: 'Base layers are designed for a sculpted fit. Check chest and shoulder measurements in the Size Guide if you prefer extra ease.',
    glove: 'Glove fit varies with hand proportions. For the best fit, also verify palm circumference and hand length in the Size Guide.',
  };

  const HEIGHT_MIN = 130;
  const HEIGHT_MAX = 200;
  const WEIGHT_MIN = 30;
  const WEIGHT_MAX = 120;
  const DEFAULT_HEIGHT_CM = 165;
  const DEFAULT_WEIGHT_KG = 52;
  const KG_TO_LBS = 2.20462262185;
  const PREFS_KEY = 'psn_size_finder_prefs_v1';
  const LIVE_DEBOUNCE_MS = 150;
  const FALLBACK_MESSAGE = 'Size recommendations could not be loaded. Please close this popup and view the Size Guide.';

  const stateByMount = new WeakMap();

  function hi(h) {
    if (h <= 159) return 0;
    if (h <= 164) return 1;
    if (h <= 169) return 2;
    if (h <= 174) return 3;
    return 4;
  }

  function wi(w) {
    if (w <= 45) return 0;
    if (w <= 49) return 1;
    if (w <= 53) return 2;
    if (w <= 57) return 3;
    if (w <= 61) return 4;
    return 5;
  }

  function nearBoundary(h, w) {
    return [159, 164, 169, 174].some((v) => Math.abs(h - v) <= 1) || [45, 49, 53, 57, 61].some((v) => Math.abs(w - v) <= 1);
  }

  function loadModel(modelUrl) {
    if (!modelUrl) return Promise.reject(new Error('missing-model-url'));
    if (!window.__sizeFinderModelPromises) window.__sizeFinderModelPromises = {};
    if (!window.__sizeFinderModelPromises[modelUrl]) {
      window.__sizeFinderModelPromises[modelUrl] = fetch(modelUrl)
        .then((response) => {
          if (!response.ok) throw new Error('model-http-' + response.status);
          return response.json();
        })
        .catch((error) => {
          delete window.__sizeFinderModelPromises[modelUrl];
          throw error;
        });
    }
    return window.__sizeFinderModelPromises[modelUrl];
  }

  function cmToFeetInches(cm) {
    const totalInches = cm / 2.54;
    let feet = Math.floor(totalInches / 12);
    let inches = Math.round(totalInches - feet * 12);
    if (inches === 12) {
      feet += 1;
      inches = 0;
    }
    return { feet, inches };
  }

  function feetInchesToCm(feet, inches) {
    return (Number(feet) * 12 + Number(inches)) * 2.54;
  }

  function kgToLbs(kg) {
    return kg * KG_TO_LBS;
  }

  function lbsToKg(lbs) {
    return lbs / KG_TO_LBS;
  }

  function roundTo(value, digits) {
    const factor = 10 ** digits;
    return Math.round(value * factor) / factor;
  }

  function formatInput(value, digits) {
    const rounded = roundTo(Number(value), digits);
    if (!Number.isFinite(rounded)) return '';
    return String(rounded);
  }

  function parseNumber(value) {
    if (value === '' || value == null) return NaN;
    const number = Number(value);
    return Number.isFinite(number) ? number : NaN;
  }

  function rawFieldValue(mount, selector) {
    const field = mount.querySelector(selector);
    return field ? String(field.value).trim() : '';
  }

  function isBlankOrPartial(raw) {
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') return true;
    if (/[.]$/.test(raw)) return true;
    return !Number.isFinite(Number(raw));
  }

  function couldStillReachRange(raw, min, max) {
    if (isBlankOrPartial(raw)) return true;
    const value = Number(raw);
    if (value >= min && value <= max) return true;
    if (value > max) return false;
    const digits = raw.replace(/[^\d]/g, '');
    const maxDigits = String(Math.floor(max)).length;
    if (digits.length >= maxDigits) return false;
    for (let extra = 1; extra <= maxDigits - digits.length; extra += 1) {
      const low = Number(digits + '0'.repeat(extra));
      const high = Number(digits + '9'.repeat(extra));
      if (low <= max && high >= min) return true;
    }
    return false;
  }

  function isSizeOptionName(name) {
    const normalized = String(name || '').toLowerCase();
    return normalized === 'size' || normalized.indexOf('size') === 0 || normalized.indexOf('尺码') !== -1 || normalized.indexOf('尺寸') !== -1;
  }

  function parseAvailableSizes(raw) {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function readLiveSizes(sectionId) {
    if (!sectionId) return null;
    const root = document.getElementById('variant-selects-' + sectionId);
    if (!root) return null;

    const radios = Array.from(root.querySelectorAll('fieldset input[type="radio"]')).filter((input) => isSizeOptionName(input.name));
    if (radios.length) {
      return radios.map((input) => ({
        value: input.value,
        available: !input.classList.contains('disabled') && !input.disabled,
      }));
    }

    const selects = Array.from(root.querySelectorAll('select'));
    for (let i = 0; i < selects.length; i += 1) {
      const select = selects[i];
      const label = root.querySelector('label[for="' + select.id + '"]');
      const optionName = (label && label.textContent) || select.name || '';
      if (!isSizeOptionName(optionName) && !isSizeOptionName(select.name)) continue;
      return Array.from(select.options).map((option) => ({
        value: option.value,
        available: option.textContent.toLowerCase().indexOf('unavailable') === -1 && !option.disabled,
      }));
    }

    return null;
  }

  function getSizes(mount) {
    const live = readLiveSizes(mount.getAttribute('data-section-id'));
    if (live && live.length) return live;
    return parseAvailableSizes(mount.getAttribute('data-available-sizes'));
  }

  function uniqueValues(sizes) {
    return sizes.map((item) => item.value);
  }

  function resolveRecommendation(modelSize, category, sizes) {
    const values = uniqueValues(sizes);
    const hasGlovePairs = values.indexOf('XS/S') !== -1 || values.indexOf('M/L') !== -1;
    let display = modelSize;
    let candidates = [];

    if (category === 'glove' && hasGlovePairs) {
      if (modelSize === 'S') {
        display = 'XS/S';
        candidates = ['XS/S'];
      } else if (modelSize === 'M') {
        display = 'M/L';
        candidates = ['M/L'];
      } else if (modelSize === 'S/M') {
        display = 'XS/S / M/L';
        candidates = ['XS/S', 'M/L'];
      } else if (modelSize.indexOf('/') !== -1) {
        display = modelSize.split('/').join(' / ');
        candidates = modelSize.split('/');
      } else {
        display = modelSize;
        candidates = [modelSize];
      }
    } else if (modelSize.indexOf('/') !== -1) {
      if (values.indexOf(modelSize) !== -1) {
        display = modelSize;
        candidates = [modelSize];
      } else {
        const parts = modelSize.split('/');
        display = parts.join(' / ');
        candidates = parts;
      }
    } else {
      display = modelSize;
      candidates = [modelSize];
    }

    if (values.length) {
      const matched = candidates.filter((value) => values.indexOf(value) !== -1);
      if (matched.length) candidates = matched;
    }

    return { display: display, candidates: candidates };
  }

  function sizeAvailability(sizes, value) {
    const match = sizes.find((item) => item.value === value);
    return match ? match.available !== false : true;
  }

  function selectButtonLabel(category, value, available) {
    if (!available) return value + ' — SOLD OUT';
    if (category === 'glove') return 'SELECT ' + value;
    return 'SELECT SIZE ' + value;
  }

  function restoreBodyLock() {
    const stillOpen = document.querySelector('modal-dialog[open], quick-add-modal[open], cart-drawer[open], .cart-drawer[open]');
    if (stillOpen) document.body.classList.add('overflow-hidden');
  }

  function hideFinder(modal) {
    if (modal && typeof modal.hide === 'function') modal.hide();
    restoreBodyLock();
  }

  function findSizeControl(sectionId, value) {
    const root = document.getElementById('variant-selects-' + sectionId);
    if (!root) return null;

    const radios = Array.from(root.querySelectorAll('fieldset input[type="radio"]')).filter((input) => isSizeOptionName(input.name));
    const radio = radios.find((input) => input.value === value);
    if (radio) return { type: 'radio', input: radio };

    const selects = Array.from(root.querySelectorAll('select'));
    for (let i = 0; i < selects.length; i += 1) {
      const select = selects[i];
      const label = root.querySelector('label[for="' + select.id + '"]');
      const optionName = (label && label.textContent) || select.name || '';
      if (!isSizeOptionName(optionName) && !isSizeOptionName(select.name)) continue;
      const option = Array.from(select.options).find((item) => item.value === value);
      if (option) return { type: 'select', input: select };
    }

    return null;
  }

  function applySize(sectionId, value) {
    const control = findSizeControl(sectionId, value);
    if (!control) return false;

    if (control.type === 'radio') {
      if (!control.input.checked) {
        control.input.click();
      }
      if (!control.input.checked) {
        control.input.checked = true;
        control.input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return true;
    }

    control.input.value = value;
    control.input.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function readPrefs() {
    try {
      const raw = window.localStorage.getItem(PREFS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const unit = parsed && parsed.unit === 'imperial' ? 'imperial' : parsed && parsed.unit === 'metric' ? 'metric' : null;
      const heightCm = Number(parsed && parsed.heightCm);
      const weightKg = Number(parsed && parsed.weightKg);
      const hasMeasures =
        Number.isFinite(heightCm) &&
        Number.isFinite(weightKg) &&
        heightCm >= HEIGHT_MIN &&
        heightCm <= HEIGHT_MAX &&
        weightKg >= WEIGHT_MIN &&
        weightKg <= WEIGHT_MAX;
      if (!unit && !hasMeasures) return null;
      return {
        unit: unit,
        heightCm: hasMeasures ? heightCm : null,
        weightKg: hasMeasures ? weightKg : null,
      };
    } catch (error) {
      return null;
    }
  }

  function writePrefs(state) {
    try {
      window.localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          unit: state.unit === 'imperial' ? 'imperial' : 'metric',
          heightCm: state.heightCm,
          weightKg: state.weightKg,
        })
      );
    } catch (error) {
      /* Private mode or blocked storage should not break the finder. */
    }
  }

  function detectDefaultUnit(mount) {
    const country = String((window.Shopify && window.Shopify.country) || (mount && mount.getAttribute('data-country')) || '').toUpperCase();
    return country === 'US' || country === 'CA' ? 'imperial' : 'metric';
  }

  function applyPrefsToState(state, mount) {
    const prefs = readPrefs();
    if (prefs) {
      state.unit = prefs.unit || detectDefaultUnit(mount);
      state.heightCm = prefs.heightCm != null ? prefs.heightCm : DEFAULT_HEIGHT_CM;
      state.weightKg = prefs.weightKg != null ? prefs.weightKg : DEFAULT_WEIGHT_KG;
      return;
    }
    state.unit = detectDefaultUnit(mount);
    state.heightCm = DEFAULT_HEIGHT_CM;
    state.weightKg = DEFAULT_WEIGHT_KG;
  }

  function getMountState(mount) {
    if (!stateByMount.has(mount)) {
      stateByMount.set(mount, {
        unit: 'metric',
        heightCm: DEFAULT_HEIGHT_CM,
        weightKg: DEFAULT_WEIGHT_KG,
        model: null,
        rendered: false,
        debounceTimer: null,
      });
    }
    return stateByMount.get(mount);
  }

  function metricErrorMessage(unit) {
    if (unit === 'imperial') {
      return 'Please enter a height between 4\'3" and 6\'7" and a weight between 66 and 265 lbs.';
    }
    return 'Please enter a height between 130 and 200 cm and a weight between 30 and 120 kg.';
  }

  function inspectFormMetric(mount, unit) {
    if (unit === 'imperial') {
      const feetRaw = rawFieldValue(mount, '[data-size-finder-feet]');
      const inchesRaw = rawFieldValue(mount, '[data-size-finder-inches]');
      const lbsRaw = rawFieldValue(mount, '[data-size-finder-lbs]');
      if (isBlankOrPartial(feetRaw) || isBlankOrPartial(inchesRaw) || isBlankOrPartial(lbsRaw)) {
        return { status: 'incomplete' };
      }
      if (couldStillReachRange(lbsRaw, 66, 265) && Number(lbsRaw) < 66) {
        return { status: 'incomplete' };
      }
      const feet = parseNumber(feetRaw);
      const inches = parseNumber(inchesRaw);
      const lbs = parseNumber(lbsRaw);
      const heightCm = feetInchesToCm(feet, inches);
      const weightKg = lbsToKg(lbs);
      if (inches < 0 || inches > 11) return { status: 'invalid' };
      if (heightCm < HEIGHT_MIN || heightCm > HEIGHT_MAX || weightKg < WEIGHT_MIN || weightKg > WEIGHT_MAX) {
        return { status: 'invalid' };
      }
      return { status: 'valid', heightCm: heightCm, weightKg: weightKg };
    }

    const heightRaw = rawFieldValue(mount, '[data-size-finder-height]');
    const weightRaw = rawFieldValue(mount, '[data-size-finder-weight]');
    if (isBlankOrPartial(heightRaw) || isBlankOrPartial(weightRaw)) {
      return { status: 'incomplete' };
    }
    if (couldStillReachRange(heightRaw, HEIGHT_MIN, HEIGHT_MAX) && Number(heightRaw) < HEIGHT_MIN) {
      return { status: 'incomplete' };
    }
    if (couldStillReachRange(weightRaw, WEIGHT_MIN, WEIGHT_MAX) && Number(weightRaw) < WEIGHT_MIN) {
      return { status: 'incomplete' };
    }
    const heightCm = parseNumber(heightRaw);
    const weightKg = parseNumber(weightRaw);
    if (heightCm < HEIGHT_MIN || heightCm > HEIGHT_MAX || weightKg < WEIGHT_MIN || weightKg > WEIGHT_MAX) {
      return { status: 'invalid' };
    }
    return { status: 'valid', heightCm: heightCm, weightKg: weightKg };
  }

  function readFormMetric(mount, unit) {
    const inspected = inspectFormMetric(mount, unit);
    if (inspected.status !== 'valid') {
      return { error: inspected.status === 'invalid' ? metricErrorMessage(unit) : '' };
    }
    return { heightCm: inspected.heightCm, weightKg: inspected.weightKg };
  }

  function fillForm(mount, state) {
    if (state.unit === 'imperial') {
      const converted = cmToFeetInches(state.heightCm);
      const feetInput = mount.querySelector('[data-size-finder-feet]');
      const inchesInput = mount.querySelector('[data-size-finder-inches]');
      const lbsInput = mount.querySelector('[data-size-finder-lbs]');
      if (feetInput) feetInput.value = String(converted.feet);
      if (inchesInput) inchesInput.value = String(converted.inches);
      if (lbsInput) lbsInput.value = formatInput(kgToLbs(state.weightKg), 0);
    } else {
      const heightInput = mount.querySelector('[data-size-finder-height]');
      const weightInput = mount.querySelector('[data-size-finder-weight]');
      if (heightInput) heightInput.value = formatInput(state.heightCm, 1);
      if (weightInput) weightInput.value = formatInput(state.weightKg, 1);
    }
  }

  function setError(mount, message) {
    const error = mount.querySelector('[data-size-finder-error]');
    if (error) error.textContent = message || '';
  }

  function hideResult(mount) {
    const resultBox = mount.querySelector('[data-size-finder-result]');
    if (!resultBox) return;
    resultBox.hidden = true;
    resultBox.innerHTML = '';
  }

  function renderResult(mount, state, result) {
    const resultBox = mount.querySelector('[data-size-finder-result]');
    if (!resultBox) return;

    const category = mount.getAttribute('data-category') || 'jacket';
    const sizes = getSizes(mount);
    const mapped = resolveRecommendation(result.size, category, sizes);
    const isDual = mapped.candidates.length > 1 || mapped.display.indexOf(' / ') !== -1;
    const boundary = nearBoundary(result.heightCm, result.weightKg);

    let caption = '';
    if (isDual) {
      const first = mapped.candidates[0] || mapped.display.split(' / ')[0];
      const second = mapped.candidates[1] || mapped.display.split(' / ')[1];
      if (category === 'glove') {
        caption =
          'Both ' +
          first +
          ' and ' +
          second +
          ' fit your measurements. Choose ' +
          first +
          ' for a closer fit, or ' +
          second +
          ' for a more relaxed feel. Also check palm circumference and hand length in the Size Guide.';
      } else {
        caption =
          'Both ' +
          first +
          ' and ' +
          second +
          ' fit your measurements. Choose ' +
          first +
          ' for a closer fit, or ' +
          second +
          ' for a more relaxed feel and heavier layering.';
      }
    } else {
      caption = 'Based on PSN customer fit data, size ' + mapped.display + ' is our primary recommendation.';
      if (boundary) caption += ' Your measurements are close to a size boundary—consider your preferred fit.';
    }

    const buttons = mapped.candidates
      .map((value) => {
        const available = sizeAvailability(sizes, value);
        return (
          '<button type="button" class="size-finder__select' +
          (available ? '' : ' size-finder__select--soldout') +
          '" data-size-finder-select="' +
          value.replace(/"/g, '&quot;') +
          '"' +
          (available ? '' : ' disabled') +
          '>' +
          selectButtonLabel(category, value, available) +
          '</button>'
        );
      })
      .join('');

    resultBox.hidden = false;
    resultBox.innerHTML =
      '<p class="size-finder__kicker">RECOMMENDED SIZE</p>' +
      '<p class="size-finder__size">' +
      mapped.display +
      '</p>' +
      '<p class="size-finder__caption">' +
      caption +
      '</p>' +
      '<p class="size-finder__note">' +
      (CATEGORY_NOTES[category] || CATEGORY_NOTES.jacket) +
      '</p>' +
      (buttons ? '<div class="size-finder__selects">' + buttons + '</div>' : '');
  }

  function recommend(mount, options) {
    const persist = !!(options && options.persist);
    const state = getMountState(mount);
    const category = mount.getAttribute('data-category') || 'jacket';
    const productModel = state.model && state.model.products && state.model.products[category];
    if (!productModel || !productModel.grid) {
      setError(mount, 'Size recommendations are unavailable right now. Please close this popup and view the Size Guide.');
      hideResult(mount);
      return;
    }

    const inspected = inspectFormMetric(mount, state.unit);
    if (inspected.status === 'incomplete') {
      setError(mount, '');
      hideResult(mount);
      return;
    }
    if (inspected.status !== 'valid') {
      setError(mount, metricErrorMessage(state.unit));
      hideResult(mount);
      return;
    }

    setError(mount, '');
    state.heightCm = inspected.heightCm;
    state.weightKg = inspected.weightKg;
    const size = productModel.grid[hi(inspected.heightCm)][wi(inspected.weightKg)];
    renderResult(mount, state, { size: size, heightCm: inspected.heightCm, weightKg: inspected.weightKg });
    if (persist) writePrefs(state);
  }

  function scheduleRecommend(mount) {
    const state = getMountState(mount);
    if (state.debounceTimer) window.clearTimeout(state.debounceTimer);
    state.debounceTimer = window.setTimeout(function () {
      state.debounceTimer = null;
      recommend(mount, { persist: true });
    }, LIVE_DEBOUNCE_MS);
  }

  function switchUnit(mount, nextUnit) {
    const state = getMountState(mount);
    if (state.unit === nextUnit) return;

    const measured = readFormMetric(mount, state.unit);
    if (!measured.error && Number.isFinite(measured.heightCm) && Number.isFinite(measured.weightKg)) {
      state.heightCm = measured.heightCm;
      state.weightKg = measured.weightKg;
    }

    state.unit = nextUnit;
    renderForm(mount, state);
    fillForm(mount, state);
    recommend(mount, { persist: true });
  }

  function renderForm(mount, state) {
    const category = mount.getAttribute('data-category') || 'jacket';
    const metricActive = state.unit === 'metric';

    mount.innerHTML =
      '<div class="size-finder">' +
      '<div class="size-finder__toolbar">' +
      '<p class="size-finder__category">' +
      (CATEGORY_LABELS[category] || CATEGORY_LABELS.jacket) +
      '</p>' +
      '<div class="size-finder__units" role="group" aria-label="Measurement units">' +
      '<button type="button" class="size-finder__unit' +
      (metricActive ? ' is-active' : '') +
      '" data-size-finder-unit="metric">CM / KG</button>' +
      '<button type="button" class="size-finder__unit' +
      (!metricActive ? ' is-active' : '') +
      '" data-size-finder-unit="imperial">FT·IN / LBS</button>' +
      '</div>' +
      '</div>' +
      '<form class="size-finder__form" data-size-finder-form>' +
      (metricActive
        ? '<div class="size-finder__fields">' +
          '<label class="size-finder__field"><span>Height (cm)</span><input data-size-finder-height type="number" inputmode="decimal" min="130" max="200" step="0.1" value="' +
          DEFAULT_HEIGHT_CM +
          '"></label>' +
          '<label class="size-finder__field"><span>Weight (kg)</span><input data-size-finder-weight type="number" inputmode="decimal" min="30" max="120" step="0.1" value="' +
          DEFAULT_WEIGHT_KG +
          '"></label>' +
          '</div>'
        : '<div class="size-finder__fields">' +
          '<div class="size-finder__field"><span>Height</span><div class="size-finder__height-imperial">' +
          '<label><span class="visually-hidden">Feet</span><input data-size-finder-feet type="number" inputmode="numeric" min="4" max="6" step="1"><em>ft</em></label>' +
          '<label><span class="visually-hidden">Inches</span><input data-size-finder-inches type="number" inputmode="decimal" min="0" max="11" step="1"><em>in</em></label>' +
          '</div></div>' +
          '<label class="size-finder__field"><span>Weight (lbs)</span><input data-size-finder-lbs type="number" inputmode="decimal" min="66" max="265" step="1"></label>' +
          '</div>') +
      '<p class="size-finder__error" data-size-finder-error role="alert"></p>' +
      '</form>' +
      '<div class="size-finder__result" data-size-finder-result hidden></div>' +
      '</div>';
  }

  function renderFallback(mount, message) {
    mount.innerHTML = '<p class="size-finder-modal__status">' + message + '</p>';
  }

  function showFinderForm(mount) {
    const state = getMountState(mount);
    applyPrefsToState(state, mount);
    state.rendered = true;
    renderForm(mount, state);
    fillForm(mount, state);
    recommend(mount, { persist: false });
  }

  function initMount(mount) {
    if (!mount) return;
    const state = getMountState(mount);

    if (state.rendered && state.model && mount.querySelector('[data-size-finder-form]')) {
      showFinderForm(mount);
      return;
    }

    const modelUrl = mount.getAttribute('data-model-url') || (mount.closest('[data-model-url]') && mount.closest('[data-model-url]').getAttribute('data-model-url'));
    mount.innerHTML = '<p class="size-finder-modal__status">Loading size recommendations…</p>';

    loadModel(modelUrl)
      .then((model) => {
        state.model = model;
        showFinderForm(mount);
      })
      .catch(() => {
        renderFallback(mount, FALLBACK_MESSAGE);
      });
  }

  function findMountFromModal(modal) {
    return modal ? modal.querySelector('[data-size-finder-mount]') : null;
  }

  function initFromOpener(opener) {
    if (!opener) return;
    const host = opener.closest('[data-modal]');
    const selector = host && host.getAttribute('data-modal');
    const modal = selector ? document.querySelector(selector) : null;
    initMount(findMountFromModal(modal));
  }

  function isFinderField(target) {
    return !!(
      target &&
      target.closest &&
      target.closest('[data-size-finder-height], [data-size-finder-weight], [data-size-finder-feet], [data-size-finder-inches], [data-size-finder-lbs]')
    );
  }

  document.addEventListener('click', function (event) {
    const unitButton = event.target.closest('[data-size-finder-unit]');
    if (unitButton) {
      const mount = unitButton.closest('[data-size-finder-mount]');
      if (mount) switchUnit(mount, unitButton.getAttribute('data-size-finder-unit'));
      return;
    }

    const selectButton = event.target.closest('[data-size-finder-select]');
    if (selectButton && !selectButton.disabled) {
      const mount = selectButton.closest('[data-size-finder-mount]');
      const modal = selectButton.closest('modal-dialog');
      if (!mount) return;
      const selected = applySize(mount.getAttribute('data-section-id'), selectButton.getAttribute('data-size-finder-select'));
      if (selected) hideFinder(modal);
      return;
    }

    const trigger = event.target.closest('[data-size-finder-trigger], modal-opener[data-modal="#SizeFinderModal"] button, modal-opener[data-modal*="SizeFinder"] button');
    if (trigger) {
      window.setTimeout(function () {
        initFromOpener(trigger);
      }, 0);
    }
  });

  document.addEventListener('input', function (event) {
    if (!isFinderField(event.target)) return;
    const mount = event.target.closest('[data-size-finder-mount]');
    if (mount) scheduleRecommend(mount);
  });

  document.addEventListener('change', function (event) {
    if (!isFinderField(event.target)) return;
    const mount = event.target.closest('[data-size-finder-mount]');
    if (mount) scheduleRecommend(mount);
  });

  document.addEventListener('submit', function (event) {
    const form = event.target.closest('[data-size-finder-form]');
    if (!form) return;
    event.preventDefault();
    const mount = form.closest('[data-size-finder-mount]');
    if (!mount) return;
    const state = getMountState(mount);
    if (state.debounceTimer) {
      window.clearTimeout(state.debounceTimer);
      state.debounceTimer = null;
    }
    recommend(mount, { persist: true });
  });

  const observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      if (mutation.type !== 'attributes' || mutation.attributeName !== 'open') return;
      const modal = mutation.target;
      if (!(modal instanceof HTMLElement) || !modal.classList.contains('size-finder-modal') || !modal.hasAttribute('open')) return;
      initMount(findMountFromModal(modal));
    });
  });

  observer.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['open'] });
})();
