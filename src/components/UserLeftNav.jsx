import React from 'react';

const navigationItems = [
  { href: '#main-content', icon: 'fa-house', label: 'डैशबोर्ड', current: true },
];

export default function UserLeftNav() {
  return (
    <aside className="user-left-nav">
      <div className="user-left-nav-heading">
        <span className="user-left-nav-icon" aria-hidden="true">
          <i className="fa-solid fa-table-columns"></i>
        </span>
        <div>
          <strong>आवेदक मेन्यू</strong>
          <small>अपना आवेदन प्रबंधित करें</small>
        </div>
      </div>
      <nav aria-label="आवेदक डैशबोर्ड">
        {navigationItems.map(({ href, icon, label, current }) => (
          <a
            key={href}
            className={current ? 'is-current' : ''}
            href={href}
            aria-current={current ? 'page' : undefined}
          >
            <i className={`fa-solid ${icon}`} aria-hidden="true"></i>
            <span>{label}</span>
            {current && <i className="fa-solid fa-chevron-left user-left-nav-arrow" aria-hidden="true"></i>}
          </a>
        ))}
      </nav>
    </aside>
  );
}
