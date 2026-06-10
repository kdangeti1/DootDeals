import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DealCard from './components/DealCard';
import DealDetail from './components/DealDetail';
import ApiKeyModal from './components/ApiKeyModal';
import './App.css';

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Connection and API key states
  const [apiKey, setApiKey] = useState(localStorage.getItem('woot_api_key') || '');
  const [isProxyActive, setIsProxyActive] = useState(false);
  const [isConnectionValid, setIsConnectionValid] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Detailed modal deal selection
  const [selectedDeal, setSelectedDeal] = useState(null);

  // Search and Sort states
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'price-asc' | 'price-desc' | 'discount'

  // Categories count map (local cache count based on loaded deals)
  const [categoryCounts, setCategoryCounts] = useState({});

  // 1. Check connection on mount or API key changes
  useEffect(() => {
    async function checkConnection() {
      // First try to check proxy endpoint
      try {
        const res = await fetch('/api/feed/Featured', { 
          headers: { 'Accept': 'application/json' } 
        });
        if (res.ok) {
          setIsProxyActive(true);
          setIsConnectionValid(true);
          setError(null);
          return;
        }
      } catch (err) {
        // Proxy not available or failed
      }

      // If proxy failed, check local storage key
      if (apiKey) {
        try {
          const res = await fetch('https://developer.woot.com/feed/Featured', {
            headers: {
              'Accept': 'application/json',
              'x-api-key': apiKey
            }
          });
          if (res.ok) {
            setIsProxyActive(false);
            setIsConnectionValid(true);
            setError(null);
            return;
          }
        } catch (err) {
          // Direct call failed (could be CORS or invalid key)
        }
      }

      // If both fail, let the user know they need to configure the key
      setIsConnectionValid(false);
      if (!apiKey) {
        setError('API Key is required to fetch deals. Please click "Setup Connection" in the top-right to configure your key.');
      } else {
        setError('Could not connect to the Woot API. Please check your API key or ensure you have configured CORS.');
      }
    }

    checkConnection();
  }, [apiKey]);

  // 2. Fetch deals when category or connection status changes
  useEffect(() => {
    let isMounted = true;
    if (!isConnectionValid) {
      setDeals([]);
      return;
    }

    async function loadDeals() {
      setLoading(true);
      setError(null);
      try {
        let url = `/api/feed/${selectedCategory}`;
        const headers = { 'Accept': 'application/json' };

        if (!isProxyActive && apiKey) {
          url = `https://developer.woot.com/feed/${selectedCategory}`;
          headers['x-api-key'] = apiKey;
        }

        const res = await fetch(url, { headers });
        if (!res.ok) {
          if (res.status === 403) {
            throw new Error('Unauthorized: Invalid API Key. Please update your key settings.');
          }
          throw new Error(`API returned error (${res.status} ${res.statusText})`);
        }

        const data = await res.json();
        
        if (isMounted) {
          const loadedDeals = data.Items || [];
          setDeals(loadedDeals);
          
          // Generate category counts from the loaded list
          const counts = { All: loadedDeals.length };
          loadedDeals.forEach(deal => {
            if (deal.Categories && deal.Categories.length > 0) {
              deal.Categories.forEach(path => {
                const parts = path.split('/');
                const primary = parts[0]; // e.g. "HOME" or "TOOLS"
                
                // Capitalize properly to match Sidebar categories if possible
                const normPrimary = primary.charAt(0) + primary.slice(1).toLowerCase();
                counts[normPrimary] = (counts[normPrimary] || 0) + 1;
              });
            }
            if (deal.IsWootOff) {
              counts['Wootoff'] = (counts['Wootoff'] || 0) + 1;
            }
            if (deal.IsFeatured) {
              counts['Featured'] = (counts['Featured'] || 0) + 1;
            }
          });
          setCategoryCounts(counts);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
          setDeals([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDeals();
    return () => { isMounted = false; };
  }, [selectedCategory, isConnectionValid, isProxyActive, apiKey]);

  // 3. Save key to local storage
  const handleSaveKey = (newKey) => {
    if (newKey) {
      localStorage.setItem('woot_api_key', newKey);
      setApiKey(newKey);
    } else {
      localStorage.removeItem('woot_api_key');
      setApiKey('');
    }
  };

  // Helper pricing extraction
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

  // 4. Client-side Search and Filter logic
  const filteredDeals = deals.filter(deal => {
    const query = searchQuery.toLowerCase();
    const titleMatch = deal.Title?.toLowerCase().includes(query);
    const subtitleMatch = deal.Subtitle?.toLowerCase().includes(query);
    const catMatch = deal.Categories?.some(cat => cat.toLowerCase().includes(query));
    return titleMatch || subtitleMatch || catMatch;
  });

  // 5. Client-side sorting logic
  const sortedDeals = [...filteredDeals].sort((a, b) => {
    const aPrice = getMinPrice(a.SalePrice);
    const bPrice = getMinPrice(b.SalePrice);

    if (sortBy === 'price-asc') {
      return aPrice - bPrice;
    }
    if (sortBy === 'price-desc') {
      return bPrice - aPrice;
    }
    if (sortBy === 'discount') {
      const aList = getMaxPrice(a.ListPrice);
      const bList = getMaxPrice(b.ListPrice);
      const aDiscount = aList > aPrice ? (1 - aPrice / aList) : 0;
      const bDiscount = bList > bPrice ? (1 - bPrice / bList) : 0;
      return bDiscount - aDiscount;
    }
    return 0; // default (feed ordering)
  });

  return (
    <div className="app-layout">
      {/* Sidebar navigation */}
      <Sidebar 
        selectedCategory={selectedCategory} 
        onSelectCategory={setSelectedCategory}
        counts={categoryCounts}
      />

      {/* Main portal contents */}
      <main className="main-content">
        <header className="top-header">
          <div>
            <h1 className="page-title">{selectedCategory} Deals</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
              Showing {sortedDeals.length} of {deals.length} deals fetched
            </p>
          </div>

          <div className="header-controls">
            {/* Search Input */}
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="Search deals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Sort Dropdown */}
            <select 
              className="search-input" 
              style={{ width: '150px', paddingLeft: '12px', cursor: 'pointer' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Default Sort</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Biggest Discount</option>
            </select>

            {/* Connection Indicator */}
            <button 
              className="connection-status" 
              onClick={() => setIsSettingsOpen(true)}
            >
              <span className={`status-dot ${isConnectionValid ? 'connected' : 'error'}`}></span>
              <span>{isConnectionValid ? (isProxyActive ? 'Env Proxy' : 'Browser Key') : 'Disconnected'}</span>
            </button>
          </div>
        </header>

        {/* Deals Display area */}
        {loading ? (
          <div className="loading-wrapper">
            <div className="spinner"></div>
            <p style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>
              Fetching latest deals from DootDeals!...
            </p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <span style={{ fontSize: '64px' }}>📡</span>
            <h3 className="empty-title">Connection Required</h3>
            <p className="empty-desc">{error}</p>
            <button 
              className="btn-primary" 
              onClick={() => setIsSettingsOpen(true)}
              style={{ marginTop: '12px' }}
            >
              Setup Connection
            </button>
          </div>
        ) : sortedDeals.length === 0 ? (
          <div className="empty-state">
            <span style={{ fontSize: '64px' }}>🛒</span>
            <h3 className="empty-title">No Deals Found</h3>
            <p className="empty-desc">
              We couldn't find any deals matching "{searchQuery}" in the "{selectedCategory}" category. Try adjusting your search or switching categories!
            </p>
          </div>
        ) : (
          <div className="deals-grid">
            {sortedDeals.map((deal) => (
              <DealCard 
                key={deal.OfferId} 
                deal={deal} 
                onClick={setSelectedDeal}
              />
            ))}
          </div>
        )}
      </main>

      {/* API Key Modal Settings */}
      <ApiKeyModal
        isOpen={isSettingsOpen}
        apiKey={apiKey}
        isProxyActive={isProxyActive}
        onSaveKey={handleSaveKey}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Deal Detail Overlay */}
      {selectedDeal && (
        <DealDetail
          deal={selectedDeal}
          apiKey={apiKey}
          isProxyActive={isProxyActive}
          onClose={() => setSelectedDeal(null)}
        />
      )}
    </div>
  );
}
