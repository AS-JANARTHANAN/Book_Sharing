import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import BookCard from '../components/BookCard';
import Icon from '../components/Icon';
import {
  formatPrice, formatDate, getConditionClass, getTypeClass, getTypeLabel, getStatusClass
} from '../utils/helpers';

const BookDetail = ({ addToast }) => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/books/${id}`)
      .then(res => { setBook(res.data.book); setSimilar(res.data.similar || []); })
      .catch(() => addToast?.('Book not found', 'error'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user) {
      api.get('/users/me/wishlist')
        .then(res => setIsWishlisted(res.data.some(b => b._id === id)))
        .catch(() => {});
    }
  }, [user, id]);

  const toggleWishlist = async () => {
    if (!user) { addToast?.('Login to add to wishlist', 'warning'); return; }
    try {
      if (isWishlisted) {
        await api.delete(`/users/me/wishlist/${id}`);
        setIsWishlisted(false); addToast?.('Removed from wishlist', 'info');
      } else {
        await api.post(`/users/me/wishlist/${id}`);
        setIsWishlisted(true); addToast?.('Added to wishlist', 'success');
      }
    } catch (e) { addToast?.(e.response?.data?.message || 'Error', 'error'); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/books/${id}`);
      addToast?.('Listing deleted', 'success');
      navigate('/listings');
    } catch (e) { addToast?.(e.response?.data?.message || 'Error deleting', 'error'); }
  };

  const handleStatusChange = async (status) => {
    setStatusUpdating(true);
    try {
      const res = await api.put(`/books/${id}`, { status });
      setBook(res.data.book);
      addToast?.(`Status updated to ${status}`, 'success');
    } catch { addToast?.('Error updating status', 'error'); }
    finally { setStatusUpdating(false); }
  };

  if (loading) return <Spinner />;
  if (!book) return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <Icon name="inbox" size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
      <h2 style={{ color: '#64748b' }}>Book not found</h2>
      <Link to="/listings" style={{ color: '#1e3a5f', fontWeight: 600 }}>Back to listings</Link>
    </div>
  );

  const isOwner = user && book.seller?._id === user._id;
  const photos = book.photos?.length > 0 ? book.photos : [];

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', paddingBottom: 60 }}>
      <div className="max-w-6xl mx-auto" style={{ padding: '24px 20px' }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 20, fontSize: 13, color: '#64748b' }}>
          <Link to="/" style={{ color: '#64748b', textDecoration: 'none' }}>Home</Link>
          <Icon name="arrowRight" size={12} color="#94a3b8" />
          <Link to="/listings" style={{ color: '#64748b', textDecoration: 'none' }}>Books</Link>
          <Icon name="arrowRight" size={12} color="#94a3b8" />
          <span style={{ color: '#1e293b', fontWeight: 500 }}>{book.title}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
          {/* Photos */}
          <div>
            <div style={{
              height: 400, borderRadius: 20, overflow: 'hidden', background: '#f1f5f9',
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12
            }}>
              {photos.length > 0 ? (
                <img src={photos[activePhoto]} alt={book.title}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                  <Icon name="bookOpen" size={80} color="#cbd5e1" style={{ margin: '0 auto 8px' }} />
                  <p>No photos available</p>
                </div>
              )}
            </div>
            {photos.length > 1 && (
              <div style={{ display: 'flex', gap: 10 }}>
                {photos.map((p, i) => (
                  <button key={i} onClick={() => setActivePhoto(i)} style={{
                    width: 80, height: 80, borderRadius: 10, overflow: 'hidden',
                    border: `2px solid ${i === activePhoto ? '#1e3a5f' : '#e2e8f0'}`,
                    cursor: 'pointer', padding: 0, background: 'none'
                  }}>
                    <img src={p} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <span className={`badge ${getTypeClass(book.listingType)}`}>{getTypeLabel(book.listingType)}</span>
              <span className={`badge ${getConditionClass(book.condition)}`}>{book.condition}</span>
              <span className={`badge ${getStatusClass(book.status)}`}>{book.status}</span>
            </div>

            <h1 style={{ fontSize: 26, fontWeight: 900, color: '#1e293b', marginBottom: 6, lineHeight: 1.3 }}>
              {book.title}
            </h1>
            <p style={{ fontSize: 16, color: '#64748b', marginBottom: 4 }}>by <strong>{book.author}</strong></p>
            <p style={{ fontSize: 14, color: '#94a3b8', marginBottom: 20 }}>
              Genre: {book.genre} &bull; Posted {formatDate(book.createdAt)}
            </p>

            {/* Pricing */}
            <div style={{
              background: 'linear-gradient(135deg, #1e3a5f, #2d5282)', borderRadius: 14,
              padding: '18px 20px', marginBottom: 20, color: 'white'
            }}>
              {book.sellPrice && (
                <div style={{ marginBottom: book.rentPricePerWeek ? 8 : 0 }}>
                  <span style={{ fontSize: 13, opacity: 0.7 }}>Buy Price</span>
                  <div style={{ fontSize: 28, fontWeight: 900, color: '#fcd34d' }}>{formatPrice(book.sellPrice)}</div>
                </div>
              )}
              {book.rentPricePerWeek && (
                <div>
                  <span style={{ fontSize: 13, opacity: 0.7 }}>Rent per Week</span>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#a7f3d0' }}>
                    {formatPrice(book.rentPricePerWeek)} / week
                  </div>
                </div>
              )}
              {book.listingType === 'swap' && !book.sellPrice && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 20, fontWeight: 700 }}>
                  <Icon name="refreshCw" size={20} color="white" /> Free Swap
                </div>
              )}
            </div>

            {/* Location */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
              {book.location?.city && (
                <span style={{ fontSize: 14, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Icon name="mapPin" size={14} color="#64748b" /> {book.location.city}
                </span>
              )}
              {book.location?.pincode && (
                <span style={{ fontSize: 14, color: '#64748b' }}>{book.location.pincode}</span>
              )}
            </div>

            {/* Description */}
            {book.description && (
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontWeight: 700, color: '#1e293b', marginBottom: 8, fontSize: 15 }}>About this book</h3>
                <p style={{ color: '#64748b', fontSize: 14, lineHeight: 1.7 }}>{book.description}</p>
              </div>
            )}

            {/* Seller Card */}
            {book.seller && (
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: 16, marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 10, textTransform: 'uppercase' }}>
                  Listed by
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div style={{
                    width: 44, height: 44, background: '#1e3a5f', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 18
                  }}>
                    {book.seller.name?.charAt(0)}
                  </div>
                  <div>
                    <Link to={`/profile/${book.seller._id}`} style={{ fontWeight: 700, color: '#1e293b', textDecoration: 'none', fontSize: 15 }}>
                      {book.seller.name}
                    </Link>
                    <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Icon name="mapPin" size={11} color="#94a3b8" /> {book.seller.city || 'N/A'}
                    </div>
                  </div>
                  {book.seller.trustScore > 0 && (
                    <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, color: '#f59e0b', fontWeight: 700, fontSize: 14 }}>
                      <Icon name="star" size={14} color="#f59e0b" /> {book.seller.trustScore}
                      <span style={{ color: '#94a3b8', fontSize: 11 }}>({book.seller.totalRatings})</span>
                    </div>
                  )}
                </div>
                {!isOwner && book.status === 'available' && (
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => {
                      if (!user) { addToast?.('Login to contact seller', 'warning'); return; }
                      setShowPhone(true);
                    }} style={{
                      flex: 1, background: 'white', color: '#1e3a5f', border: '2px solid #1e3a5f',
                      padding: '12px', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 14,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                    }}>
                      <Icon name="phone" size={16} color="#1e3a5f" /> Contact
                    </button>

                    <button onClick={() => {
                      if (!user) { addToast?.('Login to checkout', 'warning'); navigate('/login'); return; }
                      navigate(`/checkout/${book._id}`);
                    }} style={{
                      flex: 2, background: '#10b981', color: 'white', border: 'none',
                      padding: '12px', borderRadius: 10, cursor: 'pointer', fontWeight: 800, fontSize: 14,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                    }}>
                      <Icon name="checkCircle" size={16} color="white" /> {book.listingType === 'swap' ? 'Request Swap' : book.listingType === 'rent' ? 'Rent Now' : 'Buy / Rent Now'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button onClick={toggleWishlist} style={{
                flex: 1, padding: '12px', border: '2px solid #e2e8f0', borderRadius: 10,
                cursor: 'pointer', fontWeight: 600, fontSize: 14,
                background: isWishlisted ? '#fef2f2' : 'white',
                color: isWishlisted ? '#ef4444' : '#64748b',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
              }}>
                <Icon name={isWishlisted ? 'heartFilled' : 'heart'} size={16} color={isWishlisted ? '#ef4444' : '#64748b'} />
                {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
              </button>
              {isOwner && (
                <>
                  <Link to={`/sell?edit=${book._id}`} style={{
                    flex: 1, background: '#f59e0b', color: '#1e3a5f', textDecoration: 'none',
                    padding: '12px', borderRadius: 10, fontWeight: 700, fontSize: 14,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                  }}>
                    <Icon name="edit" size={15} color="#1e3a5f" /> Edit
                  </Link>
                  <button onClick={() => setShowDeleteConfirm(true)} style={{
                    padding: '12px 16px', border: '2px solid #fecaca', borderRadius: 10,
                    cursor: 'pointer', background: '#fef2f2', color: '#ef4444', display: 'flex', alignItems: 'center'
                  }}>
                    <Icon name="trash" size={16} color="#ef4444" />
                  </button>
                </>
              )}
            </div>

            {/* Status change for owner */}
            {isOwner && (
              <div style={{ marginTop: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Update Status:</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['available', 'rented', 'sold'].map(s => (
                    <button key={s} onClick={() => handleStatusChange(s)}
                      disabled={statusUpdating || book.status === s}
                      style={{
                        flex: 1, padding: '8px', border: '1.5px solid #e2e8f0', borderRadius: 8,
                        cursor: book.status === s ? 'default' : 'pointer',
                        fontSize: 12, fontWeight: 600, textTransform: 'capitalize',
                        background: book.status === s ? '#1e3a5f' : 'white',
                        color: book.status === s ? 'white' : '#64748b'
                      }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Delete Confirm Modal */}
            {showDeleteConfirm && (
              <div style={{
                position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
              }}>
                <div style={{ background: 'white', borderRadius: 20, padding: 32, maxWidth: 380, width: '90%' }}>
                  <h3 style={{ fontWeight: 800, marginBottom: 12, color: '#1e293b' }}>Delete Listing?</h3>
                  <p style={{ color: '#64748b', marginBottom: 24, fontSize: 14 }}>
                    This will permanently remove your listing. This cannot be undone.
                  </p>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => setShowDeleteConfirm(false)} style={{
                      flex: 1, padding: '12px', border: '1.5px solid #e2e8f0',
                      borderRadius: 10, cursor: 'pointer', fontWeight: 600, background: 'white'
                    }}>Cancel</button>
                    <button onClick={handleDelete} style={{
                      flex: 1, padding: '12px', background: '#ef4444', color: 'white',
                      border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                    }}>
                      <Icon name="trash" size={14} color="white" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Similar Books */}
        {similar.length > 0 && (
          <div style={{ marginTop: 48 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1e293b', marginBottom: 20 }}>
              Similar Books in {book.genre}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
              {similar.map(b => <BookCard key={b._id} book={b} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookDetail;
