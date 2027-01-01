// Format fixed amounts only. Liquid computes the discount-adjusted balance on every cart section render.
(() => {
  if (window.PSNCartFreeShipping || !window.Intl) return;
  window.PSNCartFreeShipping = true;
  const selector = 'bdi[data-psn-kind][data-iso][data-amount]';
  const cache = new Map();
  function format(node) {
    const { iso, amount, psnKind } = node.dataset;
    if (!/^[A-Z]{3}$/.test(iso) || !Number.isFinite(Number(amount))) return;
    try {
      // Use the currency's standard precision for balances, not whole shipping rates.
      const balance = psnKind === 'remaining';
      const key = balance ? `${iso}:remaining` : iso;
      if (!cache.has(key)) {
        cache.set(key, new Intl.NumberFormat(document.documentElement.lang || 'en', {
          style: 'currency', currency: iso, minimumFractionDigits: balance ? undefined : 0,
          currencyDisplay: ['CAD', 'AUD', 'NZD', 'HKD', 'TWD', 'SGD'].includes(iso) ? 'code' : 'symbol'
        }));
      }
      const formatter = cache.get(key);
      if (formatter.resolvedOptions().maximumFractionDigits === 0 && !Number.isInteger(Number(amount))) return;
      const formatted = formatter.format(Number(amount));
      if (node.textContent !== formatted) node.textContent = formatted;
    } catch (_) { /* Keep the explicit server-rendered amount. */ }
  }
  function scan(node) {
    if (node.nodeType !== 1) return;
    if (node.matches(selector)) format(node);
    node.querySelectorAll(selector).forEach(format);
  }
  scan(document.body);
  new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(scan);
  }).observe(document.body, { childList: true, subtree: true });
})();
