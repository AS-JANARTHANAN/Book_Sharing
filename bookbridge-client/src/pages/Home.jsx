import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import BookCard from '../components/BookCard';
import { SkeletonCard } from '../components/Spinner';
import Icon from '../components/Icon';
import { GENRES, formatDate } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

const CATEGORY_ICONS = {
  'Fiction': 'bookOpen', 'Non-Fiction': 'list', 'Science & Technology': 'barChart',
  'Self-Help': 'checkCircle', 'Biography': 'user', 'History': 'clock',
  'Romance': 'heart', 'Mystery & Thriller': 'eyes', 'Fantasy & Sci-Fi': 'star',
  'Children': 'book', 'Academic': 'book', 'Business': 'barChart',
  'Health & Wellness': 'checkCircle', 'Religion & Spirituality': 'star', 'Other': 'bookOpen'
};

const Home = () => {
  const [recentBooks, setRecentBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [myRentals, setMyRentals] = useState([]);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    api.get('/books?limit=8&sort=newest')
      .then(res => setRecentBooks(res.data.books || []))
      .catch(console.error)
      .finally(() => setLoading(false));
      
    if (user) {
      api.get('/transactions/me')
        .then(res => {
          const activeRentals = res.data.filter(t => t.buyer?._id === user._id && t.type === 'rental' && t.status === 'ongoing');
          setMyRentals(activeRentals);
        })
        .catch(console.error);
    }
  }, [user]);

  const handleCancelRental = async (txId) => {
    if (window.confirm('Are you sure you want to cancel this rental request?')) {
      try {
        await api.put(`/transactions/${txId}/cancel`);
        setMyRentals(prev => prev.filter(t => t._id !== txId));
      } catch (e) {
        console.error('Error cancelling rental', e);
      }
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (genreFilter) params.set('genre', genreFilter);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    
    if (Array.from(params.keys()).length > 0) {
      navigate(`/listings?${params.toString()}`);
    } else {
      navigate('/listings');
    }
  };

  const featuredGenres = GENRES.slice(0, 12);

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5282 60%, #1e3a5f 100%)',
        padding: '80px 24px', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: -50, right: -50, width: 300, height: 300, background: 'rgba(245,158,11,0.1)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: -30, left: -30, width: 200, height: 200, background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }} />

        <div style={{ position: 'relative', maxWidth: '896px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)',
            borderRadius: 20, padding: '6px 16px', marginBottom: 24
          }}>
            <Icon name="book" size={14} color="#fcd34d" />
            <span style={{ color: '#fcd34d', fontSize: 13, fontWeight: 600 }}>India's Book Sharing Community</span>
          </div>

          <h1 style={{ fontSize: 'clamp(32px, 6vw, 56px)', fontWeight: 900, color: 'white', marginBottom: 16, lineHeight: 1.2, letterSpacing: '-1px' }}>
            Give Books a<br />
            <span style={{ color: '#f59e0b' }}>Second Life</span>
          </h1>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.75)', marginBottom: 40, maxWidth: 600, margin: '0 auto 40px' }}>
            Buy, sell, rent, or swap books with people near you. Save money, share knowledge, reduce waste.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} style={{ maxWidth: 850, margin: '0 auto' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, background: 'white', borderRadius: 16, padding: 8, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
              
              <select 
                value={genreFilter}
                onChange={e => setGenreFilter(e.target.value)}
                style={{ border: '1px solid #e2e8f0', outline: 'none', fontSize: 14, padding: '10px 14px', borderRadius: 12, color: '#475569', background: '#f8fafc', flex: '1 1 140px', minWidth: '120px' }}
              >
                <option value="">All Categories</option>
                {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>

              <input
                id="home-search"
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search title, author, category..."
                style={{ flex: '2 1 200px', border: '1px solid #e2e8f0', outline: 'none', fontSize: 14, padding: '10px 14px', borderRadius: 12, color: '#1e293b', background: '#f8fafc' }}
              />

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '1 1 180px' }}>
                <input
                  type="number"
                  value={minPrice}
                  onChange={e => setMinPrice(e.target.value)}
                  placeholder="Min ₹"
                  style={{ width: '100%', border: '1px solid #e2e8f0', outline: 'none', fontSize: 14, padding: '10px 12px', borderRadius: 12, color: '#1e293b', background: '#f8fafc' }}
                />
                <span style={{ color: '#94a3b8' }}>-</span>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={e => setMaxPrice(e.target.value)}
                  placeholder="Max ₹"
                  style={{ width: '100%', border: '1px solid #e2e8f0', outline: 'none', fontSize: 14, padding: '10px 12px', borderRadius: 12, color: '#1e293b', background: '#f8fafc' }}
                />
              </div>

              <button type="submit" style={{
                background: 'linear-gradient(135deg, #1e3a5f, #2d5282)',
                color: 'white', border: 'none', borderRadius: 12,
                padding: '12px 24px', cursor: 'pointer', fontWeight: 700, fontSize: 15,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, whiteSpace: 'nowrap',
                flex: '1 1 120px'
              }}>
                <Icon name="search" size={16} color="white" /> Search
              </button>
            </div>
          </form>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 32, justifyContent: 'center', marginTop: 48, flexWrap: 'wrap' }}>
            {[
              { value: '1000+', label: 'Books Listed' },
              { value: '500+', label: 'Happy Readers' },
              { value: '₹50', label: 'Avg Rent/Week' }
            ].map((stat, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#f59e0b' }}>{stat.value}</div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Renter Dashboard (Visible only if user has active rentals) */}
      {user && myRentals.length > 0 && (
        <section style={{ padding: '40px 24px', background: '#fef3c7' }}>
          <div style={{ maxWidth: '1152px', margin: '0 auto' }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: '#92400e', marginBottom: 16 }}>Current Rentals by You</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {myRentals.map(tx => (
                <div key={tx._id} style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #fcd34d', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
                    <div style={{ width: 60, height: 80, borderRadius: 8, background: '#f1f5f9', overflow: 'hidden', flexShrink: 0 }}>
                      {tx.book?.photos?.[0] ? <img src={tx.book.photos[0]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" /> : <div style={{ height:'100%', display:'flex', alignItems:'center', justifyContent:'center'}}><Icon name="bookOpen" size={24} color="#94a3b8"/></div>}
                    </div>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>{tx.book?.title}</h3>
                      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>from {tx.seller?.name}</p>
                      <div style={{ fontSize: 12, color: '#059669', fontWeight: 600 }}>
                        Started: {formatDate(tx.rentedOn)}
                      </div>
                    </div>
                  </div>
                  <div style={{ marginTop: 'auto', display: 'flex', gap: 10 }}>
                    <Link to={`/listings/${tx.book?._id}`} style={{ flex: 1, padding: '8px', textAlign: 'center', background: '#f1f5f9', color: '#1e3a5f', borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>
                      View Details
                    </Link>
                    <button onClick={() => handleCancelRental(tx._id)} style={{ padding: '8px 16px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
                      Cancel Rental
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section style={{ padding: '60px 24px', background: '#fff' }}>
        <div style={{ maxWidth: '1152px', margin: '0 auto' }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, color: '#1e293b', textAlign: 'center', marginBottom: 8 }}>How BookBridge Works</h2>
          <p style={{ color: '#64748b', textAlign: 'center', marginBottom: 40 }}>Simple, safe, and local — 3 easy steps</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
            {[
              { icon: 'camera', step: '1', title: 'List Your Book', desc: 'Upload photos, set price or request swap. It\'s free to list.' },
              { icon: 'search', step: '2', title: 'Browse & Connect', desc: 'Find books near you. Filter by genre, price, city.' },
              { icon: 'checkCircle', step: '3', title: 'Buy, Rent or Swap', desc: 'Agree on terms, exchange locally. Rate your experience.' }
            ].map((item, i) => (
              <div key={i} style={{ background: '#f8fafc', borderRadius: 16, padding: 28, textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{
                  width: 60, height: 60, background: 'linear-gradient(135deg, #1e3a5f, #2d5282)',
                  borderRadius: '50%', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', margin: '0 auto 16px'
                }}>
                  <Icon name={item.icon} size={26} color="white" />
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', marginBottom: 6 }}>STEP {item.step}</div>
                <h3 style={{ fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>{item.title}</h3>
                <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Browse by Category */}
      <section style={{ padding: '60px 24px', background: '#f8fafc' }}>
        <div style={{ maxWidth: '1152px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1e293b' }}>Browse by Genre</h2>
              <p style={{ color: '#64748b', fontSize: 14 }}>Find your next great read</p>
            </div>
            <Link to="/listings" style={{ color: '#1e3a5f', fontWeight: 600, fontSize: 14, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              View All <Icon name="arrowRight" size={14} color="#1e3a5f" />
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12 }}>
            {featuredGenres.map(genre => (
              <Link key={genre} to={`/listings?genre=${encodeURIComponent(genre)}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  background: 'white', borderRadius: 12, padding: '16px 12px',
                  textAlign: 'center', border: '1px solid #e2e8f0', cursor: 'pointer', transition: 'all 0.2s'
                }} className="hover:shadow-md hover:border-blue-200">
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
                    <div style={{
                      width: 44, height: 44, background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
                      borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <Icon name={CATEGORY_ICONS[genre] || 'book'} size={22} color="#1e3a5f" />
                    </div>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', lineHeight: 1.3 }}>{genre}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Listings */}
      <section style={{ padding: '60px 24px', background: 'white' }}>
        <div style={{ maxWidth: '1152px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1e293b' }}>Recently Listed</h2>
              <p style={{ color: '#64748b', fontSize: 14 }}>Fresh books added by our community</p>
            </div>
            <Link to="/listings" style={{ color: '#1e3a5f', fontWeight: 600, fontSize: 14, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              View All <Icon name="arrowRight" size={14} color="#1e3a5f" />
            </Link>
          </div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : recentBooks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                <Icon name="inbox" size={48} color="#cbd5e1" />
              </div>
              <p style={{ fontSize: 18, fontWeight: 600 }}>No listings yet</p>
              <p>Be the first to list a book!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
              {recentBooks.map(book => <BookCard key={book._id} book={book} />)}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 40 }}>
            <Link to="/listings" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'linear-gradient(135deg, #1e3a5f, #2d5282)',
              color: 'white', padding: '14px 32px', borderRadius: 12,
              textDecoration: 'none', fontWeight: 700, fontSize: 15
            }}>
              Browse All Books <Icon name="arrowRight" size={16} color="white" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', padding: '60px 24px', textAlign: 'center' }}>
        <div style={{ maxWidth: '672px', margin: '0 auto' }}>
          <h2 style={{ fontSize: 28, fontWeight: 900, color: '#1e3a5f', marginBottom: 12 }}>
            Have books gathering dust?
          </h2>
          <p style={{ color: '#92400e', marginBottom: 28, fontSize: 16 }}>
            List them for free and earn money from your unused books
          </p>
          <Link to="/sell" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: '#1e3a5f', color: 'white', padding: '14px 32px',
            borderRadius: 12, textDecoration: 'none', fontWeight: 700, fontSize: 16
          }}>
            <Icon name="plus" size={18} color="white" /> List Your Book Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#1e3a5f', color: 'rgba(255,255,255,0.6)', padding: '40px 24px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
          <Icon name="book" size={20} color="#f59e0b" />
          <span style={{ fontSize: 22, fontWeight: 800, color: 'white' }}>Book<span style={{ color: '#f59e0b' }}>Bridge</span></span>
        </div>
        <p style={{ fontSize: 14, marginBottom: 16 }}>Connecting book lovers across India</p>
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 24 }}>
          <Link to="/listings" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: 13 }}>Browse Books</Link>
          <Link to="/sell" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: 13 }}>List a Book</Link>
          <Link to="/register" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: 13 }}>Register</Link>
        </div>
        <p style={{ fontSize: 12 }}>© 2024 BookBridge. Made with care for book lovers.</p>
      </footer>
    </div>
  );
};

export default Home;
