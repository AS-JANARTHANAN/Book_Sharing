import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import BookCard from '../components/BookCard';
import { SkeletonList } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { GENRES, CONDITIONS } from '../utils/helpers';
import Icon from '../components/Icon';

const LISTING_TYPES = ['sale', 'rent', 'swap', 'both'];

const Listings = ({ addToast }) => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [wishlist, setWishlist] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    genre: searchParams.get('genre') || '',
    listingType: searchParams.get('listingType') || '',
    condition: searchParams.get('condition') || '',
    city: searchParams.get('city') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    page: parseInt(searchParams.get('page') || '1')
  });

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
      const res = await api.get(`/books?${params}`);
      setBooks(res.data.books || []);
      setPagination(res.data.pagination || {});
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  useEffect(() => {
    if (user) {
      api.get('/users/me/wishlist')
        .then(res => setWishlist(res.data.map(b => b._id)))
        .catch(() => {});
    }
  }, [user]);

  const toggleWishlist = async (bookId) => {
    if (!user) { addToast?.('Login to add to wishlist', 'warning'); return; }
    const isIn = wishlist.includes(bookId);
    try {
      if (isIn) {
        await api.delete(`/users/me/wishlist/${bookId}`);
        setWishlist(prev => prev.filter(id => id !== bookId));
        addToast?.('Removed from wishlist', 'info');
      } else {
        await api.post(`/users/me/wishlist/${bookId}`);
        setWishlist(prev => [...prev, bookId]);
        addToast?.('Added to wishlist', 'success');
      }
    } catch (e) { addToast?.(e.response?.data?.message || 'Error', 'error'); }
  };

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    setSearchParams(prev => {
      if (value) prev.set(key, value); else prev.delete(key);
      prev.delete('page');
      return prev;
    });
  };

  const clearFilters = () => {
    const reset = { search: '', genre: '', listingType: '', condition: '', city: '', minPrice: '', maxPrice: '', sort: 'newest', page: 1 };
    setFilters(reset);
    setSearchParams({});
  };

  const setPage = (p) => {
    setFilters(prev => ({ ...prev, page: p }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeFiltersCount = [filters.genre, filters.listingType, filters.condition, filters.city, filters.minPrice, filters.maxPrice].filter(Boolean).length;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <div style={{ background: 'linear-gradient(135deg, #1e3a5f, #2d5282)', padding: '32px 24px' }}>
        <div className="max-w-7xl mx-auto">
          <h1 style={{ color: 'white', fontSize: 28, fontWeight: 800, marginBottom: 16 }}>Browse Books</h1>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
                <Icon name="search" size={16} color="#94a3b8" />
              </span>
              <input
                id="listings-search"
                type="text"
                value={filters.search}
                onChange={e => updateFilter('search', e.target.value)}
                placeholder="Search by title or author..."
                style={{
                  width: '100%', padding: '12px 16px 12px 40px', border: 'none',
                  borderRadius: 10, fontSize: 15, outline: 'none',
                  background: 'white', fontFamily: 'Inter, sans-serif'
                }}
              />
            </div>
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              style={{
                background: activeFiltersCount > 0 ? '#f59e0b' : 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.3)', color: 'white',
                padding: '12px 20px', borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: 14,
                display: 'flex', alignItems: 'center', gap: 8
              }}
            >
              <Icon name="filter" size={16} color="white" />
              Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
            </button>
          </div>

          {filtersOpen && (
            <div style={{
              background: 'white', borderRadius: 14, padding: 20, marginTop: 12,
              display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12
            }}>
              {[
                { key: 'genre', label: 'Genre', type: 'select', options: ['', ...GENRES], labels: ['All Genres', ...GENRES] },
                { key: 'listingType', label: 'Type', type: 'select', options: ['', ...LISTING_TYPES], labels: ['All Types', ...LISTING_TYPES.map(t => t.charAt(0).toUpperCase() + t.slice(1))] },
                { key: 'condition', label: 'Condition', type: 'select', options: ['', ...CONDITIONS], labels: ['Any Condition', ...CONDITIONS] },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>{f.label}</label>
                  <select value={filters[f.key]} onChange={e => updateFilter(f.key, e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13 }}>
                    {f.options.map((opt, i) => <option key={opt} value={opt}>{f.labels[i]}</option>)}
                  </select>
                </div>
              ))}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>City</label>
                <input value={filters.city} onChange={e => updateFilter('city', e.target.value)}
                  placeholder="e.g. Mumbai" style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13 }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>Min Price (₹)</label>
                <input type="number" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)}
                  placeholder="0" style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13 }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>Max Price (₹)</label>
                <input type="number" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)}
                  placeholder="1000" style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13 }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>Sort By</label>
                <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13 }}>
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button onClick={clearFilters} style={{
                  width: '100%', padding: '8px', border: '1.5px solid #e2e8f0',
                  borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600,
                  color: '#64748b', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                }}>
                  <Icon name="x" size={13} color="#64748b" /> Clear All
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto" style={{ padding: '24px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <p style={{ color: '#64748b', fontSize: 14 }}>
            {loading ? 'Loading...' : `${pagination.total || 0} books found`}
            {filters.search && ` for "${filters.search}"`}
          </p>
          <Link to="/sell" style={{
            background: '#f59e0b', color: '#1e3a5f', textDecoration: 'none',
            padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700,
            display: 'flex', alignItems: 'center', gap: 6
          }}>
            <Icon name="plus" size={14} color="#1e3a5f" /> List a Book
          </Link>
        </div>

        {loading ? (
          <SkeletonList count={12} />
        ) : books.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: '#94a3b8' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <Icon name="search" size={56} color="#cbd5e1" />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>No books found</h3>
            <p>Try adjusting your search or filters</p>
            <button onClick={clearFilters} style={{
              marginTop: 16, background: '#1e3a5f', color: 'white', border: 'none',
              padding: '10px 24px', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600
            }}>Clear Filters</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
            {books.map(book => (
              <BookCard key={book._id} book={book}
                onWishlistToggle={toggleWishlist}
                isWishlisted={wishlist.includes(book._id)}
              />
            ))}
          </div>
        )}

        {pagination.pages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
            <button onClick={() => setPage(filters.page - 1)} disabled={filters.page === 1} style={{
              padding: '8px 16px', border: '1.5px solid #e2e8f0', borderRadius: 8,
              cursor: filters.page === 1 ? 'not-allowed' : 'pointer',
              background: 'white', color: filters.page === 1 ? '#cbd5e1' : '#1e293b',
              fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4
            }}>
              <Icon name="arrowLeft" size={14} color={filters.page === 1 ? '#cbd5e1' : '#1e293b'} /> Prev
            </button>
            {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)} style={{
                padding: '8px 14px', border: '1.5px solid',
                borderColor: p === filters.page ? '#1e3a5f' : '#e2e8f0', borderRadius: 8, cursor: 'pointer',
                background: p === filters.page ? '#1e3a5f' : 'white',
                color: p === filters.page ? 'white' : '#1e293b', fontSize: 14, fontWeight: 600
              }}>{p}</button>
            ))}
            <button onClick={() => setPage(filters.page + 1)} disabled={filters.page === pagination.pages} style={{
              padding: '8px 16px', border: '1.5px solid #e2e8f0', borderRadius: 8,
              cursor: filters.page === pagination.pages ? 'not-allowed' : 'pointer',
              background: 'white', color: filters.page === pagination.pages ? '#cbd5e1' : '#1e293b',
              fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4
            }}>
              Next <Icon name="arrowRight" size={14} color={filters.page === pagination.pages ? '#cbd5e1' : '#1e293b'} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Listings;
