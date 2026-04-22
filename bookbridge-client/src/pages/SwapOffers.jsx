import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Spinner from '../components/Spinner';
import Icon from '../components/Icon';
import { timeSince } from '../utils/helpers';

const SwapOffers = ({ addToast }) => {
  const [data, setData] = useState({ sent: [], received: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('received');

  useEffect(() => {
    api.get('/swap/me')
      .then(res => setData(res.data))
      .catch(() => addToast?.('Error loading swap offers', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const respond = async (offerId, status) => {
    try {
      await api.put(`/swap/${offerId}`, { status });
      setData(prev => ({ ...prev, received: prev.received.map(o => o._id === offerId ? { ...o, status } : o) }));
      addToast?.(`Offer ${status}!`, status === 'accepted' ? 'success' : 'info');
    } catch (e) { addToast?.(e.response?.data?.message || 'Error', 'error'); }
  };

  if (loading) return <Spinner />;

  const statusBadge = (status) => {
    const configs = {
      pending: { bg: '#fef3c7', color: '#92400e', icon: 'clock', label: 'PENDING' },
      accepted: { bg: '#d1fae5', color: '#065f46', icon: 'checkCircle', label: 'ACCEPTED' },
      declined: { bg: '#fee2e2', color: '#991b1b', icon: 'xCircle', label: 'DECLINED' }
    };
    const c = configs[status] || configs.pending;
    return (
      <span style={{ background: c.bg, color: c.color, padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <Icon name={c.icon} size={11} color={c.color} /> {c.label}
      </span>
    );
  };

  const OfferCard = ({ offer, isSent }) => (
    <div style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'center', marginBottom: 14 }}>
        {/* Offered Book */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 6, textTransform: 'uppercase' }}>
            {isSent ? 'My Book' : 'They Offer'}
          </div>
          <div style={{ height: 80, borderRadius: 10, background: '#f1f5f9', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
            {offer.offeredBook?.photos?.[0] ? (
              <img src={offer.offeredBook.photos[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : <Icon name="bookOpen" size={28} color="#94a3b8" />}
          </div>
          <Link to={`/listings/${offer.offeredBook?._id}`} style={{ textDecoration: 'none' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', lineHeight: 1.3 }}>{offer.offeredBook?.title}</p>
          </Link>
          <p style={{ fontSize: 11, color: '#94a3b8' }}>{offer.offeredBook?.condition}</p>
        </div>

        {/* Swap Icon */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Icon name="refreshCw" size={24} color="#1e3a5f" />
        </div>

        {/* Wanted Book */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 6, textTransform: 'uppercase' }}>
            {isSent ? 'Want' : 'My Book'}
          </div>
          <div style={{ height: 80, borderRadius: 10, background: '#f1f5f9', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
            {offer.wantedBook?.photos?.[0] ? (
              <img src={offer.wantedBook.photos[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : <Icon name="bookOpen" size={28} color="#94a3b8" />}
          </div>
          <Link to={`/listings/${offer.wantedBook?._id}`} style={{ textDecoration: 'none' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', lineHeight: 1.3 }}>{offer.wantedBook?.title}</p>
          </Link>
        </div>
      </div>

      {offer.message && (
        <div style={{ background: '#f8fafc', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#64748b', marginBottom: 14, borderLeft: '3px solid #1e3a5f', display: 'flex', gap: 8 }}>
          <Icon name="mail" size={14} color="#94a3b8" style={{ flexShrink: 0, marginTop: 2 }} />
          {offer.message}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {statusBadge(offer.status)}
        <span style={{ fontSize: 12, color: '#94a3b8' }}>{timeSince(offer.createdAt)}</span>
      </div>

      {!isSent && offer.status === 'pending' && (
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={() => respond(offer._id, 'accepted')} style={{
            flex: 1, padding: '10px', background: '#10b981', color: 'white',
            border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 13,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
          }}>
            <Icon name="check" size={14} color="white" /> Accept
          </button>
          <button onClick={() => respond(offer._id, 'declined')} style={{
            flex: 1, padding: '10px', background: '#ef4444', color: 'white',
            border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 13,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
          }}>
            <Icon name="x" size={14} color="white" /> Decline
          </button>
        </div>
      )}
    </div>
  );

  const activeList = activeTab === 'received' ? data.received : data.sent;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <div style={{ background: 'linear-gradient(135deg, #1e3a5f, #2d5282)', padding: '40px 24px' }}>
        <div className="max-w-3xl mx-auto">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, background: 'rgba(255,255,255,0.1)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="refreshCw" size={22} color="white" />
            </div>
            <div>
              <h1 style={{ color: 'white', fontSize: 28, fontWeight: 900 }}>Swap Offers</h1>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>Manage your book swap requests</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto" style={{ padding: '24px 20px' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          {[
            { key: 'received', label: 'Received', icon: 'inbox', count: data.received.length },
            { key: 'sent', label: 'Sent', icon: 'send', count: data.sent.length }
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
              padding: '10px 20px', border: '1.5px solid',
              borderColor: activeTab === tab.key ? '#1e3a5f' : '#e2e8f0',
              borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 13,
              background: activeTab === tab.key ? '#1e3a5f' : 'white',
              color: activeTab === tab.key ? 'white' : '#64748b',
              fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', gap: 8
            }}>
              <Icon name={tab.icon} size={14} color={activeTab === tab.key ? 'white' : '#64748b'} />
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {activeList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: '#94a3b8' }}>
            <Icon name="refreshCw" size={48} color="#e2e8f0" style={{ margin: '0 auto 12px' }} />
            <p style={{ fontSize: 18, fontWeight: 600, color: '#64748b' }}>No {activeTab} swap offers</p>
            <Link to="/listings?listingType=swap" style={{ color: '#1e3a5f', fontWeight: 600, fontSize: 14, marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Browse books for swap <Icon name="arrowRight" size={14} color="#1e3a5f" />
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {activeList.map(offer => <OfferCard key={offer._id} offer={offer} isSent={activeTab === 'sent'} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default SwapOffers;
