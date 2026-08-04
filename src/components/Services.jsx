import { useState } from 'react';
import { services } from '../data/services.js';

const tiers = [
  { id: 'naturals', label: 'Naturals' },
  { id: 'signature', label: 'Naturals Signature' },
];

const audiences = [
  { id: 'women', label: 'Women' },
  { id: 'men', label: 'Men' },
];

function ServiceIcon({ paths }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths.map((path) => <path d={path} key={path} />)}
    </svg>
  );
}

function PriceTable({ label, items }) {
  return (
    <section className="catalogue-price-panel" aria-label={`${label} services`}>
      <div className="catalogue-price-heading">
        <span aria-hidden="true">{label === 'Women' ? 'W' : 'M'}</span>
        <h4>{label}</h4>
      </div>
      <div className="catalogue-price-list">
        {items.map((item) => (
          <div className="catalogue-price-row" key={item.name}>
            <span>{item.name}</span>
            <i aria-hidden="true" />
            <strong>{item.price}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function Services() {
  const categoryEntries = Object.entries(services);
  const [openCategory, setOpenCategory] = useState(categoryEntries[0][0]);
  const [activeTier, setActiveTier] = useState('naturals');

  const toggleCategory = (categoryId) => {
    setOpenCategory((current) => (current === categoryId ? null : categoryId));
  };

  return (
    <section className="services-section services-catalogue" id="services">
      <div className="section-heading">
        <p>Our Services</p>
        <h2>Choose Your Beauty Ritual</h2>
        <span>Explore thoughtfully curated salon services and compare Naturals and Signature experiences.</span>
      </div>

      <div className="catalogue-accordion">
        {categoryEntries.map(([categoryId, category], index) => {
          const isOpen = openCategory === categoryId;
          const panelId = `${categoryId}-pricing`;

          return (
            <article className={`catalogue-category${isOpen ? ' is-open' : ''}`} key={categoryId}>
              <button
                className="catalogue-category-trigger"
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleCategory(categoryId)}
              >
                <span className="catalogue-category-number">0{index + 1}</span>
                <span className="catalogue-category-icon"><ServiceIcon paths={category.icon} /></span>
                <span className="catalogue-category-copy">
                  <strong>{category.title}</strong>
                  <small>{category.description}</small>
                </span>
                <span className="catalogue-arrow" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5" /></svg>
                </span>
              </button>

              <div
                className="catalogue-category-panel"
                id={panelId}
                aria-hidden={!isOpen}
                inert={!isOpen ? '' : undefined}
              >
                <div className="catalogue-category-inner">
                  <div className="catalogue-tabs" role="tablist" aria-label={`${category.title} salon type`}>
                    {tiers.map((tier) => (
                      <button
                        className={activeTier === tier.id ? 'is-active' : ''}
                        type="button"
                        role="tab"
                        aria-selected={activeTier === tier.id}
                        key={tier.id}
                        onClick={() => setActiveTier(tier.id)}
                      >
                        {tier.label}
                      </button>
                    ))}
                  </div>

                  <div className="catalogue-pricing-grid" role="tabpanel">
                    {audiences.map((audience) => (
                      <PriceTable
                        key={audience.id}
                        label={audience.label}
                        items={category[activeTier][audience.id]}
                      />
                    ))}
                  </div>
                  <p className="catalogue-note">Indicative pricing · Final price may vary by hair length and service consultation.</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default Services;
