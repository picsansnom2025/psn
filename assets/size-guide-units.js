/**
 * Size Guide unit conversion, preference sync, and Find My Size handoff.
 */
(function () {
  if (window.__sizeGuideUnitsInit) return;
  window.__sizeGuideUnitsInit = true;

  const PREFS_KEY = 'psn_size_finder_prefs_v1';
  const KG_TO_LBS = 2.20462262185;
  const RANGE_SPLIT = /(\s*[-–—]\s*)/;
  const RANGE_TEST = /[-–—]/;

  function cmToInches(cm) {
    return cm / 2.54;
  }

  function kgToLbs(kg) {
    return Math.round(kg * KG_TO_LBS);
  }

  function cmToFeetInches(cm) {
    return formatHeight(Math.round(cmToInches(cm)));
  }

  function formatHeight(inches) {
    return Math.floor(inches / 12) + "'" + (inches % 12) + '"';
  }

  function formatInch(value) {
    const rounded = Math.round(value * 10) / 10;
    if (!Number.isFinite(rounded)) return '';
    return String(rounded);
  }

  function readPrefs() {
    try {
      const raw = window.localStorage.getItem(PREFS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || (parsed.unit !== 'metric' && parsed.unit !== 'imperial')) return null;
      return parsed;
    } catch (error) {
      return null;
    }
  }

  function detectDefaultUnit(modal) {
    const country = String(
      (window.Shopify && window.Shopify.country) || (modal && modal.getAttribute('data-country')) || ''
    ).toUpperCase();
    return country === 'US' || country === 'CA' ? 'imperial' : 'metric';
  }

  function resolveUnit(modal) {
    const prefs = readPrefs();
    if (prefs && (prefs.unit === 'metric' || prefs.unit === 'imperial')) return prefs.unit;
    return detectDefaultUnit(modal);
  }

  function writeUnitPref(unit) {
    try {
      let existing = {};
      const raw = window.localStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') existing = parsed;
      }
      existing.unit = unit === 'imperial' ? 'imperial' : 'metric';
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(existing));
    } catch (error) {
      /* Private mode or blocked storage should not break the guide. */
    }
  }

  function convertCmText(text) {
    return String(text || '').replace(/(\d+(?:\.\d+)?)/g, function (match) {
      return formatInch(cmToInches(Number(match)));
    });
  }

  function convertHeightPart(part) {
    const trimmed = String(part || '').trim();
    const match = trimmed.match(/^([≤≥<>]=?|)\s*(\d+(?:\.\d+)?)\s*$/);
    if (!match) return part;
    return (match[1] || '') + cmToFeetInches(Number(match[2]));
  }

  function convertWeightPart(part) {
    const trimmed = String(part || '').trim();
    const match = trimmed.match(/^([≤≥<>]=?|)\s*(\d+(?:\.\d+)?)\s*$/);
    if (!match) return part;
    return (match[1] || '') + String(kgToLbs(Number(match[2])));
  }

  function convertRange(text, convertPart) {
    const source = String(text || '');
    if (!RANGE_TEST.test(source)) return convertPart(source);
    return source
      .split(RANGE_SPLIT)
      .map(function (chunk, index) {
        return index % 2 === 1 ? chunk : convertPart(chunk);
      })
      .join('');
  }

  function convertLabel(text, unit, kind) {
    const source = String(text || '');
    if (unit !== 'imperial') return source;
    if (kind === 'label-cm') return source.replace(/\(cm\)/gi, '(in)').replace(/\bcm\b/gi, 'in');
    if (kind === 'label-height') {
      return source.replace(/\(cm\)/gi, '(ft·in)').replace(/\bcm\b/gi, 'ft·in');
    }
    if (kind === 'label-weight') {
      return source.replace(/\(kg\)/gi, '(lbs)').replace(/\bkg\b/gi, 'lbs');
    }
    return source;
  }

  function convertValue(text, unit, kind) {
    const source = String(text || '');
    if (unit !== 'imperial') return source;
    if (kind === 'cm') return convertCmText(source);
    if (kind === 'height') return convertRange(source, convertHeightPart);
    if (kind === 'weight') return convertRange(source, convertWeightPart);
    return convertLabel(source, unit, kind);
  }

  // Convert adjacent fit bands together. A shared cut (e.g. 45.5 kg)
  // puts each whole pound/inch in exactly one row/column. Keep the
  // original per-cell conversion for unrelated or unfamiliar ranges.
  function collectFitLabels(table, kind, labels) {
    const cells = Array.from(table.querySelectorAll('[data-sg-unit="' + kind + '"]'));
    if (cells.length < 2) return;
    const scale = kind === 'height' ? 1 / 2.54 : KG_TO_LBS;
    const format = kind === 'height' ? formatHeight : String;
    const bands = cells.map(function (cell) {
      const text = (cell.getAttribute('data-metric') || '').trim();
      const range = text.match(/^(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)$/);
      if (range) return [Number(range[1]), Number(range[2])];
      const limit = text.match(/^([≤≥])\s*(\d+(?:\.\d+)?)$/);
      if (!limit) return null;
      return limit[1] === '≤' ? [-Infinity, Number(limit[2])] : [Number(limit[2]), Infinity];
    });
    if (bands.some(band => !band || band[0] > band[1])) return;

    let low = Math.round(bands[0][0] * scale);
    const values = [];
    for (let i = 0; i < bands.length; i++) {
      const end = bands[i][1];
      const next = bands[i + 1];
      let high = Math.round(end * scale);
      if (next) {
        const gap = next[0] - end;
        if (gap < 0 || gap > 1) return;
        high = Math.ceil((end + next[0]) * scale / 2) - 1;
      }
      if (high < low) return;
      if (low === -Infinity) values.push('≤' + format(high));
      else if (high === Infinity) values.push('≥' + format(low));
      else if (low === high) values.push(format(low));
      else values.push(format(low) + '-' + format(high));
      low = high + 1;
    }
    cells.forEach((cell, i) => labels.set(cell, values[i]));
  }

  function applyModalUnit(modal, unit) {
    if (!modal) return;
    const fitLabels = new Map();
    if (unit === 'imperial') {
      modal.querySelectorAll('table').forEach(function (table) {
        collectFitLabels(table, 'height', fitLabels);
        collectFitLabels(table, 'weight', fitLabels);
      });
    }
    modal.querySelectorAll('[data-sg-unit]').forEach(function (node) {
      const metric = node.getAttribute('data-metric');
      if (metric == null) return;
      node.textContent = fitLabels.get(node) || convertValue(metric, unit, node.getAttribute('data-sg-unit'));
    });

    modal.querySelectorAll('[data-size-guide-unit]').forEach(function (button) {
      const active = button.getAttribute('data-size-guide-unit') === unit;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    modal.setAttribute('data-size-guide-current-unit', unit);
  }

  function applyAllGuides(unit) {
    document.querySelectorAll('modal-dialog.size-guide-modal:not(.size-finder-modal)').forEach(function (modal) {
      applyModalUnit(modal, unit || resolveUnit(modal));
    });
  }

  function restoreBodyLock() {
    const stillOpen = document.querySelector('modal-dialog[open], quick-add-modal[open], cart-drawer[open], .cart-drawer[open]');
    if (stillOpen) document.body.classList.add('overflow-hidden');
  }

  function findFinderModal(guideModal) {
    if (!guideModal) return null;
    if (guideModal.id) {
      const paired = document.querySelector('.size-finder-modal[data-size-guide-modal="#' + guideModal.id + '"]');
      if (paired) return paired;
    }
    return document.getElementById('SizeFinderModal');
  }

  function openFinderFromGuide(button) {
    const guideModal = button.closest('modal-dialog.size-guide-modal');
    const finderModal = findFinderModal(guideModal);
    if (!guideModal || !finderModal) return;

    if (typeof guideModal.hide === 'function') guideModal.hide();
    restoreBodyLock();
    if (typeof finderModal.show === 'function') finderModal.show(button);
    restoreBodyLock();
  }

  document.addEventListener('click', function (event) {
    const unitButton = event.target.closest('button[data-size-guide-unit]');
    if (unitButton) {
      const modal = unitButton.closest('modal-dialog.size-guide-modal');
      const nextUnit = unitButton.getAttribute('data-size-guide-unit');
      if (!modal || (nextUnit !== 'metric' && nextUnit !== 'imperial')) return;
      writeUnitPref(nextUnit);
      applyAllGuides(nextUnit);
      return;
    }

    const finderButton = event.target.closest('[data-size-guide-open-finder]');
    if (finderButton) {
      event.preventDefault();
      openFinderFromGuide(finderButton);
    }
  });

  const observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      if (mutation.type === 'attributes' && mutation.attributeName === 'open') {
        const modal = mutation.target;
        if (modal instanceof HTMLElement && modal.classList.contains('size-guide-modal') && !modal.classList.contains('size-finder-modal') && modal.hasAttribute('open')) {
          applyModalUnit(modal, resolveUnit(modal));
        }
        return;
      }

      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach(function (node) {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches && node.matches('modal-dialog.size-guide-modal:not(.size-finder-modal)')) {
            applyModalUnit(node, resolveUnit(node));
          }
          if (node.querySelectorAll) {
            node.querySelectorAll('modal-dialog.size-guide-modal:not(.size-finder-modal)').forEach(function (modal) {
              applyModalUnit(modal, resolveUnit(modal));
            });
          }
        });
      }
    });
  });

  observer.observe(document.documentElement, { attributes: true, childList: true, subtree: true, attributeFilter: ['open'] });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      applyAllGuides();
    });
  } else {
    applyAllGuides();
  }
})();
