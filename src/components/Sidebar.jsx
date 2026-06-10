import React from 'react';

const CATEGORIES = [
  { id: 'All', label: 'All Deals', icon: '🛍️' },
  { id: 'Featured', label: 'Featured Deals', icon: '⭐' },
  { id: 'Wootoff', label: 'Woot-Off!', icon: '⚡', isWootOff: true },
  { id: 'Clearance', label: 'Clearance', icon: '🏷️' },
  { id: 'Computers', label: 'Computers', icon: '💻' },
  { id: 'Electronics', label: 'Electronics', icon: '🔌' },
  { id: 'Home', label: 'Home & Kitchen', icon: '🏠' },
  { id: 'Gourmet', label: 'Gourmet Food', icon: '🍳' },
  { id: 'Shirts', label: 'Shirts & Apparel', icon: '👕' },
  { id: 'Sports', label: 'Sports & Outdoors', icon: '⚽' },
  { id: 'Tools', label: 'Tools & Garden', icon: '🔧' }
];

export default function Sidebar({ selectedCategory, onSelectCategory, counts = {} }) {
  return (
    <aside className="sidebar">
      <div className="brand-section">
        <span className="logo-text">
          <span className="logo-accent-green">Doot</span>
          Deals
          <span className="logo-exclamation">!</span>
        </span>
      </div>

      <nav className="nav-menu">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          const count = counts[cat.id];
          const classes = [
            'nav-item',
            isActive ? 'active' : '',
            cat.isWootOff ? 'wootoff-nav' : ''
          ].filter(Boolean).join(' ');

          return (
            <button
              key={cat.id}
              className={classes}
              onClick={() => onSelectCategory(cat.id)}
              style={cat.isWootOff && !isActive ? { 
                border: '1px dashed var(--woot-orange)', 
                color: 'var(--woot-orange)' 
              } : {}}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '18px' }}>{cat.icon}</span>
                <span>{cat.label}</span>
              </span>
              {count !== undefined && count > 0 && (
                <span className="badge-count">{count}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border-color)', fontSize: '12px', color: 'var(--text-secondary)' }}>
        <p>© 2026 DootDeals Portal</p>
        <p style={{ marginTop: '4px' }}>Data updated in real-time</p>
      </div>
    </aside>
  );
}
