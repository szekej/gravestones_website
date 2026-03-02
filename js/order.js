/**
 * order.js
 * Order page functionality:
 *  - Render design selection grid
 *  - Highlight selected card & populate hidden field
 *  - Stone color selection → populate hidden field
 *  - Form validation + submission (Formspree)
 *  - Success / error state
 */

(function () {
  'use strict';

  const grid = document.getElementById('order-grid');
  const hiddenModel = document.getElementById('field-model');
  const hiddenColor = document.getElementById('field-color');
  const selectionSummary = document.getElementById('selection-summary');
  const summaryText = document.getElementById('summary-text');
  const form = document.getElementById('order-form');
  const submitBtn = document.getElementById('submit-btn');
  const successMsg = document.getElementById('form-success');
  const errorBanner = document.getElementById('form-error');

  /* ── Render design grid ── */
  function renderGrid() {
    if (!grid) return;
    const designs = loadDesigns();

    if (!designs.length) {
      grid.innerHTML = `<p class="empty-state" style="grid-column:1/-1">No designs available.</p>`;
      return;
    }

    grid.innerHTML = designs.map((d, i) => `
      <article class="design-card reveal reveal-delay-${(i % 3) + 1}"
               data-id="${escapeAttr(d.id)}"
               data-name="${escapeAttr(d.name)}"
               role="button"
               tabindex="0"
               aria-label="Select design: ${escapeAttr(d.name)}">
        <div class="card-img-wrap">
          <img src="${escapeAttr(d.image)}"
               alt="${escapeAttr(d.name)}"
               loading="lazy"
               onerror="this.src='https://placehold.co/600x400/f0ece6/8a7558?text=Design'">
        </div>
        <div class="card-body">
          <h3 class="card-title">${escapeHtml(d.name)}</h3>
          <p class="card-desc">${escapeHtml(d.description)}</p>
          <button class="card-select-btn" type="button">Select</button>
        </div>
      </article>
    `).join('');

    // Scroll-reveal
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
      grid.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    } else {
      grid.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    }

    // Selection handlers
    grid.querySelectorAll('.design-card').forEach(card => {
      const selectCard = () => handleDesignSelect(card);
      card.addEventListener('click', selectCard);
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectCard(); }
      });
    });
  }

  function handleDesignSelect(card) {
    // Deselect all
    grid.querySelectorAll('.design-card').forEach(c => {
      c.classList.remove('selected');
      c.querySelector('.card-select-btn').textContent = 'Select';
    });

    // Select this one
    card.classList.add('selected');
    card.querySelector('.card-select-btn').textContent = '✓ Selected';

    const modelName = card.dataset.name;
    if (hiddenModel) hiddenModel.value = modelName;

    updateSummary();

    // Smooth scroll to next step
    const colorStep = document.getElementById('step-color');
    if (colorStep) {
      setTimeout(() => colorStep.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    }
  }

  /* ── Stone color ── */
  document.querySelectorAll('input[name="stone_color"]').forEach(radio => {
    radio.addEventListener('change', () => {
      if (hiddenColor) hiddenColor.value = radio.value;
      updateSummary();
    });
  });

  function updateSummary() {
    const model = hiddenModel ? hiddenModel.value : '';
    const color = hiddenColor ? hiddenColor.value : '';
    if (!selectionSummary || !summaryText) return;

    const parts = [];
    if (model) parts.push(`<strong>Model:</strong> ${escapeHtml(model)}`);
    if (color) parts.push(`<strong>Stone:</strong> ${escapeHtml(color)}`);

    if (parts.length) {
      summaryText.innerHTML = parts.join('  ·  ');
      selectionSummary.classList.add('visible');
    } else {
      selectionSummary.classList.remove('visible');
    }
  }

  /* ── Form validation & submission ── */
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateForm()) return;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';

      // Hide previous messages
      if (successMsg) successMsg.classList.remove('visible');
      if (errorBanner) errorBanner.classList.remove('visible');

      try {
        const data = new FormData(form);
        const resp = await fetch(form.action, {
          method: 'POST',
          body: data,
          headers: { 'Accept': 'application/json' }
        });

        if (resp.ok) {
          form.reset();
          if (hiddenModel) hiddenModel.value = '';
          if (hiddenColor) hiddenColor.value = '';
          // Deselect cards
          if (grid) grid.querySelectorAll('.design-card').forEach(c => {
            c.classList.remove('selected');
            const btn = c.querySelector('.card-select-btn');
            if (btn) btn.textContent = 'Select';
          });
          if (selectionSummary) selectionSummary.classList.remove('visible');
          if (successMsg) {
            successMsg.classList.add('visible');
            successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } else {
          throw new Error('Server error');
        }
      } catch {
        if (errorBanner) {
          errorBanner.classList.add('visible');
          errorBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Order Inquiry';
      }
    });
  }

  function validateForm() {
    let valid = true;
    const emailField = form.querySelector('#field-email');
    const phoneField = form.querySelector('#field-phone');

    // Email
    if (emailField) {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim());
      setFieldError(emailField, !ok, 'Please enter a valid email address.');
      if (!ok) valid = false;
    }

    // Phone
    if (phoneField) {
      const ok = /^[\d\s\+\-\(\)]{7,20}$/.test(phoneField.value.trim());
      setFieldError(phoneField, !ok, 'Please enter a valid phone number.');
      if (!ok) valid = false;
    }

    return valid;
  }

  function setFieldError(input, hasError, msg) {
    const errEl = input.parentElement.querySelector('.form-error-msg');
    input.classList.toggle('error', hasError);
    if (errEl) errEl.classList.toggle('visible', hasError);
    if (hasError && errEl && !errEl.textContent) errEl.textContent = msg;
  }

  /* ── Helpers ── */
  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }
  function escapeAttr(str) {
    return (str || '').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ── Init ── */
  renderGrid();

})();
