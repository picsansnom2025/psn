(function () {
  if (window.PSNCartFreeShipping) return;
  window.PSNCartFreeShipping = true;

  var unlockedHtml = '<svg class="cart-free-shipping__check" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M1.5 6.2 4.4 9.1 10.5 2.8" fill="none" stroke="currentColor" stroke-width="1"></path></svg>';

  function formatMoney(cents, currency) {
    var amount = cents / 100;
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount);
    } catch (error) {
      return amount.toFixed(2);
    }
  }

  function apply(el) {
    if (!el || el.getAttribute('data-needs-conversion') !== 'true') return;
    var currencyApi = window.Shopify && window.Shopify.currency;
    var rate = currencyApi ? parseFloat(currencyApi.rate) : NaN;
    if (!rate || !isFinite(rate) || rate <= 0) return;

    var thresholdUsd = parseInt(el.getAttribute('data-threshold-usd-cents'), 10);
    var cartTotal = parseInt(el.getAttribute('data-cart-total-cents'), 10);
    if (!isFinite(thresholdUsd) || !isFinite(cartTotal) || thresholdUsd <= 0) return;

    var currency = el.getAttribute('data-currency') || currencyApi.active || 'USD';
    var threshold = Math.round(thresholdUsd * rate);
    var remaining = Math.max(threshold - cartTotal, 0);
    var progress = Math.min(100, (cartTotal / threshold) * 100);
    var message = el.querySelector('[data-shipping-message]');
    var fill = el.querySelector('[data-shipping-fill]');

    if (fill) fill.style.width = progress.toFixed(1) + '%';
    if (message) {
      var strong = document.createElement('strong');
      if (cartTotal >= threshold) {
        message.innerHTML = unlockedHtml;
        strong.textContent = el.dataset.psnFree || 'You’ve unlocked complimentary shipping';
        message.append(strong);
      } else {
        var parts = (el.dataset.psnMore || 'Add @ more for complimentary shipping').split('@');
        strong.textContent = formatMoney(remaining, currency);
        message.replaceChildren(parts[0], strong, parts[1]);
      }
    }
    el.classList.remove('is-pending');
  }

  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches('[data-cart-free-shipping]')) apply(root);
    if (root.querySelectorAll) {
      root.querySelectorAll('[data-cart-free-shipping][data-needs-conversion="true"]').forEach(apply);
    }
  }

  function boot() {
    scan(document.body);
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(scan);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
