/**
 * designs-data.js
 * CMS-like data layer for gravestone designs.
 * Admins can use admin.html to manage designs without editing code.
 * In production, replace this with a real CMS / API endpoint.
 */

const DEFAULT_DESIGNS = [
  {
    id: "gm-001",
    name: "Classic Onyx",
    description: "A timeless upright black granite memorial with polished finish and elegant engraving surface. Ideal for traditional cemeteries.",
    image: "https://images.unsplash.com/photo-1601662528567-526cd06f6582?w=800&q=80",
    category: "Upright"
  },
  {
    id: "gm-002",
    name: "Serenity Arch",
    description: "Gracefully arched headstone in dark gray granite, offering a peaceful silhouette with a satin-polished face.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    category: "Arched"
  },
  {
    id: "gm-003",
    name: "Heritage Slab",
    description: "Flat granite slab design with a modern, low-profile aesthetic. Available in multiple stone colors.",
    image: "https://images.unsplash.com/photo-1569012871812-f38ee64cd54c?w=800&q=80",
    category: "Flat"
  },
  {
    id: "gm-004",
    name: "Marble Cross",
    description: "Handcrafted white marble cross memorial, symbolising faith and eternal remembrance. Intricate detail work available.",
    image: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80",
    category: "Cross"
  },
  {
    id: "gm-005",
    name: "Modern Monolith",
    description: "A bold rectangular column in polished black granite with laser-etched portrait capability.",
    image: "https://images.unsplash.com/photo-1564419320461-6870880221ad?w=800&q=80",
    category: "Upright"
  },
  {
    id: "gm-006",
    name: "Garden Ledger",
    description: "Horizontal ledger stone in gray granite with a flush-to-ground installation — perfect for garden-style memorial parks.",
    image: "https://images.unsplash.com/photo-1508185159346-bb1c5887a6b0?w=800&q=80",
    category: "Flat"
  }
];

/**
 * Load designs from localStorage (admin edits) or fall back to defaults.
 * @returns {Array} Array of design objects
 */
function loadDesigns() {
  try {
    const stored = localStorage.getItem('gm_designs');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) { /* ignore */ }
  return DEFAULT_DESIGNS;
}

/**
 * Save designs array to localStorage.
 * @param {Array} designs
 */
function saveDesigns(designs) {
  localStorage.setItem('gm_designs', JSON.stringify(designs));
}
