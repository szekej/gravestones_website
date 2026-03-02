/**
 * designs.js
 * Designs page functionality:
 *  - Render CMS design grid
 *  - Lightbox open/close
 */

(function () {
  'use strict';

  const grid = document.getElementById('designs-grid');
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbDesc = document.getElementById('lb-desc');
  const lbClose = document.getElementById('lb-close');

  if (!grid) return;

  /* ── Render grid ── */
  function renderGrid() {
    const designs = loadDesigns();

    if (!designs.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 00-1.883 2.542l.857 6a2.25 2.25 0 002.227 1.932H19.05a2.25 2.25 0 002.227-1.932l.857-6a2.25 2.25 0 00-1.883-2.542m-16.5 0V6A2.25 2.25 0 016 3.75h3.879a1.5 1.5 0 011.06.44l2.122 2.12a1.5 1.5 0 001.06.44H18A2.25 2.25 0 0120.25 9v.776"/>
        </svg>
        <p>No designs found.</p>
      </div>`;
      return;
    }

    grid.innerHTML = designs.map((d, i) => `
      <article class="design-card reveal reveal-delay-${(i % 3) + 1}"
               data-id="${escapeAttr(d.id)}"
               role="button"
               tabindex="0"
               aria-label="View ${escapeAttr(d.name)} details">
        <div class="card-img-wrap">
          <img src="${escapeAttr(d.image)}"
               alt="${escapeAttr(d.name)}"
               loading="lazy"
               onerror="this.src='https://placehold.co/600x400/f0ece6/8a7558?text=Design'">
          <div class="card-overlay" aria-hidden="true">
            <div class="card-overlay-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196 7.5 7.5 0 0016.803 16.803z
                     M10.5 7.5v6M7.5 10.5h6"/>
              </svg>
            </div>
          </div>
        </div>
        <div class="card-body">
          <h3 class="card-title">${escapeHtml(d.name)}</h3>
          <p class="card-desc">${escapeHtml(d.description)}</p>
        </div>
      </article>
    `).join('');

    // Re-run reveal observer on new elements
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

    // Attach click / keyboard handlers
    grid.querySelectorAll('.design-card').forEach(card => {
      card.addEventListener('click', () => openLightbox(card.dataset.id));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(card.dataset.id); }
      });
    });
  }

  /* ── Lightbox ── */
  function openLightbox(id) {
    const designs = loadDesigns();
    const d = designs.find(x => x.id === id);
    if (!d || !lightbox) return;

    lbImg.src = d.image;
    lbImg.alt = d.name;
    lbTitle.textContent = d.name;
    lbDesc.textContent = d.description;

    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLightbox();
  });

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
