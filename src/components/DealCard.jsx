import React from 'react';

export default function DealCard({ deal, onClick }) {
  const {
    Title,
    Subtitle,
    Photo,
    SalePrice,
    ListPrice,
    IsWootOff,
    IsSoldOut,
    IsFeatured,
    IsAvailableOnMobileAppOnly,
    IsFulfilledByAmazon,
    Categories = []
  } = deal;

  // Format price helper
  const formatPrice = (priceObj) => {
    if (!priceObj) return null;
    if (typeof priceObj === 'number') return `$${priceObj.toFixed(2)}`;
    
    const { Minimum, Maximum } = priceObj;
    if (Minimum === undefined && Maximum === undefined) return null;
    if (Minimum === Maximum) return `$${(Minimum || 0).toFixed(2)}`;
    return `$${(Minimum || 0).toFixed(2)} - $${(Maximum || 0).toFixed(2)}`;
  };

  // Helper to check if prices exist
  const getMinPrice = (priceObj) => {
    if (!priceObj) return 0;
    if (typeof priceObj === 'number') return priceObj;
    return priceObj.Minimum || 0;
  };

  const getMaxPrice = (priceObj) => {
    if (!priceObj) return 0;
    if (typeof priceObj === 'number') return priceObj;
    return priceObj.Maximum || 0;
  };

  const saleMin = getMinPrice(SalePrice);
  const listMax = getMaxPrice(ListPrice);
  
  // Calculate discount percentage
  const discountPercent = listMax > saleMin 
    ? Math.round((1 - (saleMin / listMax)) * 100) 
    : 0;

  // Clean category display
  const primaryCategory = Categories.length > 0 
    ? Categories[Categories.length - 1].split('/').pop() 
    : 'Woot Deal';

  return (
    <article 
      className={`deal-card ${IsWootOff ? 'wootoff-card' : ''}`}
      onClick={() => onClick(deal)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick(deal);
        }
      }}
    >
      <div className="image-container">
        {/* Badges container */}
        <div className="card-badges">
          {IsWootOff && <span className="badge wootoff">Woot-Off!</span>}
          {IsFeatured && <span className="badge featured">Featured</span>}
          {IsFulfilledByAmazon && (
            <span className="badge fba" title="Prime Free Shipping">
              📦 Prime
            </span>
          )}
          {IsAvailableOnMobileAppOnly && (
            <span className="badge" style={{ backgroundColor: '#aa3bff', color: '#fff' }}>
              📱 App Only
            </span>
          )}
        </div>

        {/* Discount Badge */}
        {discountPercent > 0 && !IsSoldOut && (
          <div className="discount-tag">-{discountPercent}%</div>
        )}

        {/* Product image */}
        <img 
          src={Photo || 'https://via.placeholder.com/300x240?text=No+Image+Available'} 
          alt={Title} 
          className="deal-image"
          loading="lazy"
        />

        {/* Sold out overlay */}
        {IsSoldOut && (
          <div className="soldout-overlay">
            <span className="soldout-banner">Sold Out</span>
          </div>
        )}
      </div>

      <div className="deal-info">
        <span className="deal-category">{primaryCategory}</span>
        <h3 className="deal-title" title={Title}>{Title}</h3>
        {Subtitle && (
          <p 
            style={{ 
              fontSize: '13px', 
              color: 'var(--text-secondary)', 
              overflow: 'hidden', 
              textOverflow: 'ellipsis', 
              whiteSpace: 'nowrap' 
            }}
            title={Subtitle}
          >
            {Subtitle}
          </p>
        )}
        
        <div className="deal-pricing">
          <span className="sale-price">{formatPrice(SalePrice)}</span>
          {discountPercent > 0 && (
            <span className="list-price">{formatPrice(ListPrice)}</span>
          )}
        </div>
      </div>
    </article>
  );
}
