import branches from '../data/branches.js';

function Branches() {
  const openBranchMap = (mapsLink) => {
    window.open(mapsLink, '_blank', 'noopener,noreferrer');
  };

  const handleCardKeyDown = (event, mapsLink) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openBranchMap(mapsLink);
    }
  };

  return (
    <section className="branches" id="branches">
      <div className="section-heading">
        <p>Our Chennai Locations</p>
        <h2>Find Your Nearest Naturals Salon</h2>
      </div>
      <div className="branch-grid">
        {branches.map((branch) => (
          <article
            className="branch-card branch-card-clickable"
            key={branch.id}
            role="link"
            tabIndex="0"
            aria-label={`Open ${branch.name} in Google Maps`}
            onClick={() => openBranchMap(branch.mapsLink)}
            onKeyDown={(event) => handleCardKeyDown(event, branch.mapsLink)}
          >
            <div className="branch-image">
              <img
                src={branch.image}
                alt={branch.imageAlt ?? `${branch.name} salon`}
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </div>
            <h3>{branch.name}</h3>
            <button
              className="branch-map-button"
              type="button"
              aria-label={`Open ${branch.name} in Google Maps`}
              onClick={(event) => {
                event.stopPropagation();
                openBranchMap(branch.mapsLink);
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              Open in Google Maps
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Branches;
