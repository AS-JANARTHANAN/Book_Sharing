import { Link } from 'react-router-dom';
import { formatPrice, getConditionClass, getTypeClass, getTypeLabel, truncate, timeSince } from '../utils/helpers';
import Icon from './Icon';

const BookCard = ({ book, onWishlistToggle, isWishlisted }) => {
  const photo = book.photos?.[0];
  const displayPrice = book.listingType === 'rent'
    ? `₹${book.rentPricePerWeek}/wk`
    : book.listingType === 'swap'
    ? 'SWAP'
    : book.listingType === 'both'
    ? `₹${book.sellPrice} / ₹${book.rentPricePerWeek}wk`
    : formatPrice(book.sellPrice);

  return (
    <div className="book-card bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 relative">
      {/* Wishlist button */}
      {onWishlistToggle && (
        <button
          onClick={(e) => { e.preventDefault(); onWishlistToggle(book._id); }}
          style={{
            position: 'absolute', top: 10, right: 10, zIndex: 10,
            background: 'rgba(255,255,255,0.92)', border: 'none',
            borderRadius: '50%', width: 34, height: 34, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)'
          }}
        >
          <Icon
            name={isWishlisted ? 'heartFilled' : 'heart'}
            size={17}
            color={isWishlisted ? '#ef4444' : '#94a3b8'}
          />
        </button>
      )}

      <Link to={`/listings/${book._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        {/* Image */}
        <div style={{ height: 200, overflow: 'hidden', background: '#f8fafc', position: 'relative' }}>
          {photo ? (
            <img
              src={photo}
              alt={book.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={e => { e.target.style.display = 'none'; }}
            />
          ) : (
            <div style={{
              height: '100%', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg, #e2e8f0, #f1f5f9)', gap: 8
            }}>
              <Icon name="bookOpen" size={48} color="#94a3b8" />
              <span style={{ fontSize: 12, color: '#94a3b8' }}>No photo</span>
            </div>
          )}

          {/* Status overlay */}
          {book.status !== 'available' && (
            <div style={{
              position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <span style={{
                background: 'white', color: '#1e293b', fontWeight: 800,
                padding: '6px 16px', borderRadius: 20, fontSize: 13, textTransform: 'uppercase'
              }}>
                {book.status}
              </span>
            </div>
          )}
        </div>

        {/* Card Content */}
        <div style={{ padding: '14px 16px' }}>
          {/* Badges */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
            <span className={`badge ${getTypeClass(book.listingType)}`}>
              {getTypeLabel(book.listingType)}
            </span>
            <span className={`badge ${getConditionClass(book.condition)}`}>
              {book.condition}
            </span>
          </div>

          {/* Title & Author */}
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', marginBottom: 2, lineHeight: 1.3 }}>
            {truncate(book.title, 45)}
          </h3>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>by {book.author}</p>

          {/* Price */}
          <div style={{ fontSize: 18, fontWeight: 800, color: '#1e3a5f', marginBottom: 8 }}>
            {displayPrice}
          </div>

          {/* Footer */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 3 }}>
              <Icon name="mapPin" size={12} color="#94a3b8" />
              {book.location?.city || 'N/A'}
            </span>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>
              {timeSince(book.createdAt)}
            </span>
          </div>

          {/* Seller */}
          {book.seller && (
            <div style={{
              marginTop: 10, paddingTop: 10, borderTop: '1px solid #f1f5f9',
              display: 'flex', alignItems: 'center', gap: 6
            }}>
              <div style={{
                width: 22, height: 22, background: '#1e3a5f', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontSize: 10, fontWeight: 700
              }}>
                {book.seller.name?.charAt(0)}
              </div>
              <span style={{ fontSize: 12, color: '#64748b' }}>{book.seller.name}</span>
              {book.seller.trustScore > 0 && (
                <span style={{ fontSize: 11, color: '#f59e0b', marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Icon name="star" size={11} color="#f59e0b" />
                  {book.seller.trustScore}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
};

export default BookCard;
