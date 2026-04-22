import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Icon from '../components/Icon';
import { formatPrice } from '../utils/helpers';

const Checkout = ({ addToast }) => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [txType, setTxType] = useState('sale'); // 'sale' or 'rental'
  const [rentalWeeks, setRentalWeeks] = useState(1);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!user) {
      addToast?.('Please login to checkout', 'warning');
      navigate('/login');
      return;
    }

    api.get(`/books/${id}`)
      .then(res => {
        const b = res.data.book;
        setBook(b);
        // Determine default txType
        if (location.state?.type) {
          setTxType(location.state.type);
        } else if (b.listingType === 'rent') {
          setTxType('rental');
        } else if (b.listingType === 'swap') {
          setTxType('swap');
        } else {
          setTxType('sale');
        }
      })
      .catch(() => {
        addToast?.('Book not found', 'error');
        navigate('/listings');
      })
      .finally(() => setLoading(false));
  }, [id, user, location.state, navigate, addToast]);

  const handleCheckout = async () => {
    setProcessing(true);
    // Mocking payment delay
    setTimeout(async () => {
      try {
        const amount = txType === 'rental' 
          ? book.rentPricePerWeek * rentalWeeks 
          : txType === 'sale' ? book.sellPrice : 0;

        const dueDate = txType === 'rental' 
          ? new Date(Date.now() + rentalWeeks * 7 * 24 * 60 * 60 * 1000) 
          : null;

        const res = await api.post('/transactions', {
          bookId: book._id,
          type: txType,
          amount,
          dueDate
        });

        // Update user context with new wallet balance (simulate refresh)
        const meRes = await api.get('/auth/me');
        setUser(meRes.data.user);

        navigate('/payment-success', { state: { transaction: res.data.transaction, cashback: res.data.cashback } });
      } catch (e) {
        addToast?.(e.response?.data?.message || 'Checkout failed', 'error');
        setProcessing(false);
      }
    }, 1500);
  };

  if (loading) return <Spinner />;
  if (!book) return null;

  const amount = txType === 'rental' 
    ? book.rentPricePerWeek * rentalWeeks 
    : txType === 'sale' ? book.sellPrice : 0;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '40px 24px' }}>
      <div className="max-w-3xl mx-auto">
        <h1 style={{ fontSize: 28, fontWeight: 900, color: '#1e293b', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Icon name="lock" size={24} color="#1e3a5f" /> Secure Checkout
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: 24, alignItems: 'start' }}>
          {/* Left Column - Details */}
          <div>
            <div style={{ background: 'white', borderRadius: 16, padding: 24, border: '1px solid #e2e8f0', marginBottom: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 16 }}>Order Summary</h2>
              
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ width: 80, height: 100, borderRadius: 8, background: '#f1f5f9', overflow: 'hidden' }}>
                  {book.photos?.[0] ? (
                    <img src={book.photos[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                      <Icon name="bookOpen" size={24} color="#94a3b8" />
                    </div>
                  )}
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, color: '#1e293b', fontSize: 16 }}>{book.title}</h3>
                  <p style={{ color: '#64748b', fontSize: 14 }}>by {book.author}</p>
                  <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 4 }}>Seller: {book.seller?.name}</p>
                </div>
              </div>

              <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid #f1f5f9' }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 8 }}>Transaction Type</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  {book.listingType === 'both' || book.listingType === 'sale' ? (
                    <button onClick={() => setTxType('sale')} style={{
                      flex: 1, padding: '10px', borderRadius: 8, border: `2px solid ${txType === 'sale' ? '#1e3a5f' : '#e2e8f0'}`,
                      background: txType === 'sale' ? '#eff6ff' : 'white', cursor: 'pointer', fontWeight: 600, color: '#1e293b'
                    }}>Buy</button>
                  ) : null}
                  {book.listingType === 'both' || book.listingType === 'rent' ? (
                    <button onClick={() => setTxType('rental')} style={{
                      flex: 1, padding: '10px', borderRadius: 8, border: `2px solid ${txType === 'rental' ? '#1e3a5f' : '#e2e8f0'}`,
                      background: txType === 'rental' ? '#eff6ff' : 'white', cursor: 'pointer', fontWeight: 600, color: '#1e293b'
                    }}>Rent</button>
                  ) : null}
                </div>
              </div>

              {txType === 'rental' && (
                <div style={{ marginTop: 20 }}>
                  <label style={{ fontSize: 14, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 8 }}>Rental Duration (Weeks)</label>
                  <input type="number" min="1" max="12" value={rentalWeeks} onChange={(e) => setRentalWeeks(parseInt(e.target.value) || 1)}
                    style={{ width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: 8, outline: 'none' }} />
                </div>
              )}
            </div>
            
            <div style={{ background: '#f8fafc', borderRadius: 16, padding: 20, border: '1px dashed #cbd5e1' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                 <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   <Icon name="gift" size={20} color="white" />
                 </div>
                 <div>
                   <h4 style={{ fontWeight: 700, color: '#92400e', fontSize: 14 }}>Earn Cashback!</h4>
                   <p style={{ color: '#b45309', fontSize: 12 }}>You will receive 2% of the amount back to your digital wallet.</p>
                 </div>
               </div>
            </div>
          </div>

          {/* Right Column - Payment */}
          <div style={{ background: 'white', borderRadius: 16, padding: 24, border: '1px solid #e2e8f0', position: 'sticky', top: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 20 }}>Payment Details</h2>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 15, color: '#475569' }}>
              <span>Item Total</span>
              <span>{formatPrice(amount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 15, color: '#475569' }}>
              <span>Platform Fee</span>
              <span>₹0</span>
            </div>

            <div style={{ margin: '20px 0', borderTop: '1px dashed #e2e8f0' }}></div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, fontSize: 18, fontWeight: 800, color: '#1e293b' }}>
              <span>Total Pay</span>
              <span>{formatPrice(amount)}</span>
            </div>

            <button onClick={handleCheckout} disabled={processing} style={{
              width: '100%', padding: '14px', background: '#1e3a5f', color: 'white', border: 'none',
              borderRadius: 12, cursor: processing ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}>
              {processing ? <Spinner size="small" /> : <><Icon name="creditCard" size={18} color="white" /> Pay {formatPrice(amount)}</>}
            </button>
            <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: 12, marginTop: 12 }}>
              This is a simulated mock payment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
