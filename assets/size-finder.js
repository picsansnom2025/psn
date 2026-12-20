/**
 * Find My Size placeholder: VIEW SIZE GUIDE closes the finder and opens
 * the matching Size Guide modal for this product or quick-add instance.
 */
(function () {
  if (window.__sizeFinderInit) return;
  window.__sizeFinderInit = true;

  document.addEventListener('click', function (event) {
    const button = event.target.closest('[data-size-finder-open-guide]');
    if (!button) return;

    event.preventDefault();

    const finder = button.closest('modal-dialog');
    if (finder && typeof finder.hide === 'function') {
      finder.hide();
    }

    const selector = (finder && finder.getAttribute('data-size-guide-modal')) || '#SizeGuideModal';
    const guide = document.querySelector(selector);
    if (guide && typeof guide.show === 'function') {
      guide.show(button);
    }
  });
})();
