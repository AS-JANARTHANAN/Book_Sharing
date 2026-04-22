import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Spinner from '../components/Spinner';
import BookCard from '../components/BookCard';
import Icon from '../components/Icon';

const Wishlist = ({ addToast }) => {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/me/wishlist')
      .then(res => setBooks(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const removeFromWishlist = async (bookId) => {
    try {
      await api.delete(`/users/me/wishlist/${bookId}`);
      setBooks(prev => prev.filter(b => b._id !== bookId));
      addToast?.('Removed from wishlist', 'info');
    } catch { addToast?.('Error removing book', 'error'); }
  };

  if (loading) return <Spinner />;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <div style={{ background: 'linear-gradient(135deg, #1e3a5f, #2d5282)', padding: '40px 24px' }}>
        <div className="max-w-6xl mx-auto">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, background: 'rgba(255,255,255,0.1)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="heartFilled" size={22} color="#ef4444" />
            </div>
            <div>
              <h1 style={{ color: 'white', fontSize: 28, fontWeight: 900 }}>My Wishlist</h1>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>
                {books.length} book{books.length !== 1 ? 's' : ''} saved
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto" style={{ padding: '32px 20px' }}>
        {books.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: '#94a3b8' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <Icon name="heart" size={64} color="#e2e8f0" />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>Your wishlist is empty</h3>
            <p style={{ marginBottom: 24 }}>Browse books and add them to save for later</p>
            <Link to="/listings" style={{
              background: '#1e3a5f', color: 'white', textDecoration: 'none',
              padding: '12px 24px', borderRadius: 10, fontWeight: 700,
              display: 'inline-flex', alignItems: 'center', gap: 8
            }}>
              <Icon name="search" size={16} color="white" /> Browse Books
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
            {books.map(book => (
              <BookCard key={book._id} book={book} onWishlistToggle={removeFromWishlist} isWishlisted={true} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
