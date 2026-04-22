import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Icon from '../components/Icon';
import { formatDate, formatPrice } from '../utils/helpers';

const Transactions = ({ addToast }) => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [ratingModal, setRatingModal] = useState(null);
  const [ratingForm, setRatingForm] = useState({ stars: 5, comment: '' });
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    api.get('/transactions/me')
      .then(res => setTransactions(res.data))
      .catch(() => addToast?.('Error loading transactions', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleMarkReturned = async (txId) => {
    try {
      await api.put(`/transactions/${txId}`, { status: 'completed', returnedOn: new Date() });
      setTransactions(prev => prev.map(t => t._id === txId ? { ...t, status: 'completed', returnedOn: new Date() } : t));
      addToast?.('Marked as returned!', 'success');
    } catch { addToast?.('Error updating transaction', 'error'); }
  };

  const submitRating = async () => {
    setSubmittingRating(true);
    try {
      await api.post('/ratings', { transactionId: ratingModal.txId, rateeId: ratingModal.rateeId, stars: ratingForm.stars, comment: ratingForm.comment });
      addToast?.('Rating submitted!', 'success');
      setRatingModal(null);
    } catch (e) { addToast?.(e.response?.data?.message || 'Error submitting rating', 'error'); }
    finally { setSubmittingRating(false); }
  };

  const filtered = transactions.filter(t => {
    if (activeTab === 'all') return true;
    if (activeTab === 'buying') return t.buyer?._id === user?._id;
    if (activeTab === 'selling') return t.seller?._id === user?._id;
    return true;
  });

  if (loading) return <Spinner />;

  const typeColors = { sale: '#3b82f6', rental: '#10b981', swap: '#f59e0b' };
  const typeIcons = { sale: 'tag', rental: 'calendar', swap: 'refreshCw' };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <div style={{ background: 'linear-gradient(135deg, #1e3a5f, #2d5282)', padding: '40px 24px' }}>
        <div className="max-w-4xl mx-auto">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, background: 'rgba(255,255,255,0.1)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="list" size={22} color="white" />
            </div>
            <div>
              <h1 style={{ color: 'white', fontSize: 28, fontWeight: 900 }}>Transaction History</h1>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>Your rental and purchase records</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto" style={{ padding: '24px 20px' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          {[{ key: 'all', label: 'All' }, { key: 'buying', label: 'I Bought/Rented' }, { key: 'selling', label: 'I Sold/Lent' }].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
              padding: '8px 18px', border: '1.5px solid',
              borderColor: activeTab === tab.key ? '#1e3a5f' : '#e2e8f0',
              borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: 13,
              background: activeTab === tab.key ? '#1e3a5f' : 'white',
              color: activeTab === tab.key ? 'white' : '#64748b', fontFamily: 'Inter, sans-serif'
            }}>
              {tab.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: '#94a3b8' }}>
            <Icon name="inbox" size={48} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
            <p style={{ fontSize: 18, fontWeight: 600, color: '#64748b' }}>No transactions yet</p>
            <Link to="/listings" style={{ color: '#1e3a5f', fontWeight: 600, marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Browse books <Icon name="arrowRight" size={14} color="#1e3a5f" />
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map(tx => {
              const isBuyer = tx.buyer?._id === user?._id;
              const other = isBuyer ? tx.seller : tx.buyer;
              const statusColor = tx.status === 'completed' ? '#10b981' : '#f59e0b';
              return (
                <div key={tx._id} style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                    <div style={{ width: 64, height: 64, borderRadius: 10, background: '#f1f5f9', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {tx.book?.photos?.[0] ? (
                        <img src={tx.book.photos[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : <Icon name="bookOpen" size={28} color="#94a3b8" />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                        <span style={{ background: typeColors[tx.type] + '20', color: typeColors[tx.type], padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Icon name={typeIcons[tx.type] || 'tag'} size={10} color={typeColors[tx.type]} />
                          {tx.type?.toUpperCase()}
                        </span>
                        <span style={{ background: statusColor + '20', color: statusColor, padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Icon name={tx.status === 'completed' ? 'checkCircle' : 'clock'} size={10} color={statusColor} />
                          {tx.status === 'completed' ? 'COMPLETED' : 'ONGOING'}
                        </span>
                        <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 'auto' }}>
                          {isBuyer ? 'From' : 'To'} {other?.name}
                        </span>
                      </div>
                      <Link to={`/listings/${tx.book?._id}`} style={{ textDecoration: 'none' }}>
                        <h3 style={{ fontWeight: 700, color: '#1e293b', fontSize: 15, marginBottom: 2 }}>{tx.book?.title}</h3>
                      </Link>
                      <p style={{ fontSize: 13, color: '#64748b' }}>by {tx.book?.author}</p>
                      <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap', fontSize: 13 }}>
                        {tx.amount > 0 && <span style={{ color: '#1e3a5f', fontWeight: 700 }}>₹{tx.amount}</span>}
                        {tx.rentedOn && <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="calendar" size={12} color="#94a3b8" /> {formatDate(tx.rentedOn)}</span>}
                        {tx.dueDate && <span style={{ color: new Date(tx.dueDate) < new Date() ? '#ef4444' : '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="clock" size={12} color={new Date(tx.dueDate) < new Date() ? '#ef4444' : '#94a3b8'} /> Due: {formatDate(tx.dueDate)}</span>}
                        {tx.returnedOn && <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="checkCircle" size={12} color="#10b981" /> Returned: {formatDate(tx.returnedOn)}</span>}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                    {tx.type === 'rental' && tx.status === 'ongoing' && !isBuyer && (
                      <button onClick={() => handleMarkReturned(tx._id)} style={{
                        padding: '8px 14px', background: '#10b981', color: 'white',
                        border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13,
                        display: 'flex', alignItems: 'center', gap: 6
                      }}>
                        <Icon name="check" size={13} color="white" /> Mark as Returned
                      </button>
                    )}
                    {tx.status === 'completed' && (
                      <button onClick={() => { setRatingModal({ txId: tx._id, rateeId: other?._id, rateeName: other?.name }); }} style={{
                        padding: '8px 14px', background: '#f59e0b', color: '#1e3a5f',
                        border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13,
                        display: 'flex', alignItems: 'center', gap: 6
                      }}>
                        <Icon name="star" size={13} color="#1e3a5f" /> Rate {other?.name}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Rating Modal */}
      {ratingModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 20 }}>
          <div style={{ background: 'white', borderRadius: 20, padding: 32, maxWidth: 400, width: '100%' }}>
            <h3 style={{ fontWeight: 800, marginBottom: 6, color: '#1e293b' }}>Rate {ratingModal.rateeName}</h3>
            <p style={{ fontSize: 14, color: '#64748b', marginBottom: 20 }}>How was your experience?</p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, justifyContent: 'center' }}>
              {[1, 2, 3, 4, 5].map(s => (
                <button key={s} onClick={() => setRatingForm(prev => ({ ...prev, stars: s }))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                  <Icon name={s <= ratingForm.stars ? 'star' : 'starEmpty'} size={32} color={s <= ratingForm.stars ? '#f59e0b' : '#e2e8f0'} />
                </button>
              ))}
            </div>
            <textarea value={ratingForm.comment} onChange={e => setRatingForm(prev => ({ ...prev, comment: e.target.value }))}
              placeholder="Share your experience (optional)..." rows={3}
              style={{ width: '100%', padding: '10px 12px', border: '2px solid #e2e8f0', borderRadius: 10, resize: 'none', fontSize: 14, fontFamily: 'Inter, sans-serif', marginBottom: 16, outline: 'none' }} />
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setRatingModal(null)} style={{ flex: 1, padding: '12px', border: '1.5px solid #e2e8f0', borderRadius: 10, cursor: 'pointer', fontWeight: 600, background: 'white' }}>Cancel</button>
              <button onClick={submitRating} disabled={submittingRating} style={{ flex: 1, padding: '12px', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Icon name="check" size={14} color="white" /> {submittingRating ? 'Saving...' : 'Submit Rating'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
