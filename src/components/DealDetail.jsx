import React, { useEffect, useState } from 'react';

export default function DealDetail({ deal, onClose, apiKey, isProxyActive }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fullOffer, setFullOffer] = useState(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('features'); // 'features' | 'specs' | 'attributes'

  const { OfferId, Title, Photo, SalePrice, ListPrice, ForumUrl, Url } = deal;

  useEffect(() => {
    let isMounted = true;

    async function fetchOfferDetails() {
      setLoading(true);
      setError(null);
      
      try {
        let response;
        const headers = { 'Accept': 'application/json' };
        
        // Determine request path and headers based on proxy configuration
        if (isProxyActive) {
          response = await fetch(`/api/offers/${OfferId}`, { headers });
        } else if (apiKey) {
          // If proxy is not active but we have a client key, fetch directly (using CORS proxy if needed, or direct)
          headers['x-api-key'] = apiKey;
          response = await fetch(`https://developer.woot.com/offers/${OfferId}`, { headers });
        } else {
          throw new Error("No API key configured. Open settings in the top right to configure your Woot API Key.");
        }

        if (!response.ok) {
          if (response.status === 403) {
            throw new Error("Invalid API Key (403 Forbidden). Please check your key configuration.");
          }
          throw new Error(`Failed to fetch deal details (${response.status} ${response.statusText})`);
        }

        const data = await response.json();
        
        if (isMounted) {
          setFullOffer(data);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    if (OfferId) {
      fetchOfferDetails();
    }
  }, [OfferId, apiKey, isProxyActive]);

  // Render HTML safely if present, or format as list if plain text
  const formatListText = (text) => {
    if (!text) return 'No information available.';
    
    // Check if the text contains HTML tags (e.g., <p>, <span>, <strong>)
    const looksLikeHtml = /<[a-z][\s\S]*>/i.test(text);
    if (looksLikeHtml) {
      return <div dangerouslySetInnerHTML={{ __html: text }} />;
    }

    // If it's a list with custom separators or bullet points, split them
    if (text.includes('•')) {
      return (
        <ul>
          {text.split('•').map((item, idx) => {
            const clean = item.trim();
            return clean ? <li key={idx}>{clean}</li> : null;
          })}
        </ul>
      );
    }
    if (text.includes('- ') && text.includes('\n')) {
      return (
        <ul>
          {text.split('\n').map((item, idx) => {
            const clean = item.replace(/^-\s*/, '').trim();
            return clean ? <li key={idx}>{clean}</li> : null;
          })}
        </ul>
      );
    }
    
    // Normal paragraphs divided by newlines
    return text.split('\n').map((para, idx) => (
      <p key={idx} style={{ marginBottom: '10px' }}>{para}</p>
    ));
  };

  // Setup photo list
  const photos = fullOffer?.Photos?.length > 0 
    ? fullOffer.Photos 
    : [{ Url: Photo, Caption: Title }];

  // Extract attributes from items
  const attributes = fullOffer?.Items?.[0]?.Attributes || [];
  const specsContent = fullOffer?.Specs || '';
  const featuresContent = fullOffer?.Features || '';
  const isWootOff = fullOffer?.IsWootOff || deal.IsWootOff;
  const isSoldOut = fullOffer?.IsSoldOut || deal.IsSoldOut;
  const stockRemaining = fullOffer?.PercentageRemainingBlurred;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
          ✕
        </button>

        {loading ? (
          <div className="loading-wrapper" style={{ padding: '60px 0' }}>
            <div className={`spinner ${isWootOff ? 'wootoff-spinner' : ''}`}></div>
            <p style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>Loading complete specifications...</p>
          </div>
        ) : error ? (
          <div className="empty-state" style={{ padding: '60px 40px' }}>
            <span style={{ fontSize: '48px' }}>⚠️</span>
            <h4 className="empty-title">Error Loading Details</h4>
            <p className="empty-desc">{error}</p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
              <button className="nav-item" onClick={onClose}>Close</button>
              <a href={Url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                View on Woot.com
              </a>
            </div>
          </div>
        ) : (
          <div className="modal-body">
            {/* Gallery Section */}
            <div className="gallery-section">
              <div className="main-photo-wrapper">
                <img 
                  src={photos[activePhotoIdx]?.Url || Photo} 
                  alt={photos[activePhotoIdx]?.Caption || Title} 
                  className="main-photo"
                />
              </div>

              {photos.length > 1 && (
                <div className="thumbnail-list">
                  {photos.map((photo, idx) => (
                    <button 
                      key={idx} 
                      className={`thumbnail-btn ${activePhotoIdx === idx ? 'active' : ''}`}
                      onClick={() => setActivePhotoIdx(idx)}
                    >
                      <img src={photo.Url} alt={`Thumbnail ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              )}

              {/* Woot-off specific stock bar */}
              {isWootOff && stockRemaining !== undefined && stockRemaining !== null && (
                <div className="wootoff-stock-box">
                  <div className="wootoff-stock-label">
                    <span>⚡ Woot-Off Active Deal</span>
                    <span>{stockRemaining}% Remaining</span>
                  </div>
                  <div className="progress-track">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${stockRemaining}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Details Section */}
            <div className="details-section">
              <div>
                <span className="deal-category">
                  {fullOffer?.Items?.[0]?.Attributes?.find(a => a.Key === 'Condition')?.Value || 'Deal Details'}
                </span>
                <h2 className="modal-title" style={{ marginTop: '4px' }}>
                  {fullOffer.FullTitle || Title}
                </h2>
                {deal.Subtitle && <p className="modal-subtitle" style={{ marginTop: '6px' }}>{deal.Subtitle}</p>}
              </div>

              {/* Price and Checkout Box */}
              <div className="price-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block' }}>Sale Price</span>
                    <span className="sale-price" style={{ fontSize: '26px' }}>
                      {typeof fullOffer.Items?.[0]?.SalePrice === 'number' 
                        ? `$${fullOffer.Items[0].SalePrice.toFixed(2)}` 
                        : typeof SalePrice === 'number'
                          ? `$${SalePrice.toFixed(2)}`
                          : `$${(SalePrice?.Minimum || 0).toFixed(2)}`}
                    </span>
                  </div>
                  
                  {fullOffer.Items?.[0]?.ListPrice > 0 && (
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block' }}>List Price</span>
                      <span className="list-price" style={{ fontSize: '18px' }}>
                        ${fullOffer.Items[0].ListPrice.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>

                {fullOffer.PurchaseLimit > 0 && (
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    ⚠️ Purchase Limit: {fullOffer.PurchaseLimit} per customer
                  </p>
                )}

                <a 
                  href={Url || `https://www.woot.com/offers/${OfferId}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className={`buy-button ${isWootOff ? 'wootoff-btn' : ''}`}
                  style={isSoldOut ? { backgroundColor: '#64748b', cursor: 'not-allowed', transform: 'none', boxShadow: 'none' } : {}}
                >
                  {isSoldOut ? 'Sold Out' : 'Buy Now on Woot.com'}
                </a>
              </div>

              {/* Info tabs */}
              <div className="info-tabs">
                <button 
                  className={`tab-btn ${activeTab === 'features' ? 'active' : ''}`}
                  onClick={() => setActiveTab('features')}
                >
                  Features
                </button>
                <button 
                  className={`tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
                  onClick={() => setActiveTab('specs')}
                >
                  Specs
                </button>
                {attributes.length > 0 && (
                  <button 
                    className={`tab-btn ${activeTab === 'attributes' ? 'active' : ''}`}
                    onClick={() => setActiveTab('attributes')}
                  >
                    Details
                  </button>
                )}
              </div>

              {/* Tab contents */}
              <div className="tab-content">
                {activeTab === 'features' && formatListText(featuresContent)}
                {activeTab === 'specs' && formatListText(specsContent)}
                {activeTab === 'attributes' && (
                  <div className="attributes-grid">
                    {attributes.map((attr, idx) => (
                      <div key={idx} className="attribute-item">
                        <div className="attribute-key">{attr.Key}</div>
                        <div className="attribute-value">{attr.Value}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Forum reference */}
              {ForumUrl && (
                <a 
                  href={ForumUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="forum-link"
                >
                  💬 Join the Discussion on Woot Forums
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
