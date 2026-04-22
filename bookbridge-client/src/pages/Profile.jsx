import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Spinner from '../components/Spinner';
import BookCard from '../components/BookCard';
import Icon from '../components/Icon';
import { formatDate, timeSince } from '../utils/helpers';

const Profile = ({ addToast }) => {
  const { userId } = useParams();
  const { user: currentUser, setUser } = useAuth();
  const navigate = useNavigate();
  const isMe = userId === 'me' || (currentUser && userId === currentUser._id);
  const [profile, setProfile] = useState(null);
  const [books, setBooks] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('listings');
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

  const profileId = isMe ? currentUser?._id : userId;

  useEffect(() => {
    if (!profileId) { navigate('/login'); return; }
    setLoading(true);
    Promise.all([
      api.get(`/users/${profileId}`),
      api.get(`/books/user/${profileId}`),
      api.get(`/ratings/user/${profileId}`)
    ]).then(([pRes, bRes, rRes]) => {
      setProfile(pRes.data);
      setBooks(bRes.data);
      setRatings(rRes.data);
      setEditForm({ name: pRes.data.name, phone: pRes.data.phone || '', city: pRes.data.city || '', pincode: pRes.data.pincode || '', bio: pRes.data.bio || '' });
    }).catch(() => addToast?.('Profile not found', 'error'))
      .finally(() => setLoading(false));
  }, [profileId]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/users/me', editForm);
      setProfile(res.data.user);
      setUser(res.data.user);
      setEditing(false);
      addToast?.('Profile updated!', 'success');
    } catch { addToast?.('Error updating profile', 'error'); }
    finally { setSaving(false); }
  };

  if (loading) return <Spinner />;
  if (!profile) return (<div style={{ textAlign: 'center', padding: 60 }}><p>Profile not found</p></div>);

  const inputStyle = { width: '100%', padding: '10px 12px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif' };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', paddingBottom: 60 }}>
      {/* Profile Header */}
      <div style={{ background: 'linear-gradient(135deg, #1e3a5f, #2d5282)', padding: '48px 24px 80px' }}>
        <div className="max-w-4xl mx-auto" style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <div style={{
            width: 90, height: 90, background: '#f59e0b', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36, fontWeight: 900, color: '#1e3a5f', flexShrink: 0,
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
          }}>
            {profile.name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ color: 'white', fontSize: 26, fontWeight: 900, marginBottom: 4 }}>{profile.name}</h1>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 4 }}>
              {profile.city && (
                <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Icon name="mapPin" size={13} color="rgba(255,255,255,0.6)" /> {profile.city}
                </span>
              )}
              <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Icon name="calendar" size={13} color="rgba(255,255,255,0.6)" /> Member since {formatDate(profile.createdAt)}
              </span>
            </div>
            {profile.bio && <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 4 }}>{profile.bio}</p>}
          </div>
          <div style={{ textAlign: 'center' }}>
            {profile.trustScore > 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center' }}>
                <Icon name="star" size={24} color="#f59e0b" />
                <span style={{ fontSize: 28, fontWeight: 900, color: '#f59e0b' }}>{profile.trustScore}</span>
              </div>
            ) : (
              <div style={{ fontSize: 28, fontWeight: 900, color: 'rgba(255,255,255,0.3)' }}>—</div>
            )}
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>{profile.totalRatings || 0} reviews</div>
          </div>
          {isMe && (
            <button onClick={() => setEditing(!editing)} style={{
              background: editing ? '#f59e0b' : 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.3)', color: 'white',
              padding: '10px 20px', borderRadius: 10, cursor: 'pointer', fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <Icon name={editing ? 'x' : 'edit'} size={14} color="white" />
              {editing ? 'Cancel' : 'Edit Profile'}
            </button>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto" style={{ padding: '0 20px', marginTop: -40 }}>
        {/* Edit Form */}
        {editing && isMe && (
          <div style={{ background: 'white', borderRadius: 16, padding: 24, boxShadow: '0 10px 30px rgba(0,0,0,0.08)', marginBottom: 24 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 16, color: '#1e293b' }}>Edit Profile</h3>
            <form onSubmit={handleSave} style={{ display: 'grid', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  { key: 'name', label: 'Name' }, { key: 'phone', label: 'Phone' },
                  { key: 'city', label: 'City' }, { key: 'pincode', label: 'Pincode' }
                ].map(f => (
                  <div key={f.key}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>{f.label}</label>
                    <input value={editForm[f.key]} onChange={e => setEditForm(prev => ({ ...prev, [f.key]: e.target.value }))} style={inputStyle} />
                  </div>
                ))}
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>Bio</label>
                <textarea value={editForm.bio} onChange={e => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                  rows={2} placeholder="Tell others about yourself..." style={{ ...inputStyle, resize: 'none' }} />
              </div>
              <button type="submit" disabled={saving} style={{
                background: '#1e3a5f', color: 'white', border: 'none', padding: '12px',
                borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
              }}>
                <Icon name="check" size={15} color="white" /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'Listings', count: books.length, icon: 'book' },
            { label: 'Available', count: books.filter(b => b.status === 'available').length, icon: 'checkCircle' },
            { label: 'Reviews', count: ratings.length, icon: 'star' }
          ].map(s => (
            <div key={s.label} style={{
              background: 'white', borderRadius: 14, padding: '20px 16px', textAlign: 'center',
              boxShadow: '0 4px 15px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9'
            }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
                <Icon name={s.icon} size={24} color="#1e3a5f" />
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#1e3a5f' }}>{s.count}</div>
              <div style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9' }}>
            {[
              { key: 'listings', label: 'Listings', icon: 'book' },
              { key: 'reviews', label: 'Reviews', icon: 'star' }
            ].map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
                flex: 1, padding: '14px', border: 'none', cursor: 'pointer',
                fontWeight: 700, fontSize: 14, fontFamily: 'Inter, sans-serif',
                background: 'none', borderBottom: `3px solid ${activeTab === tab.key ? '#1e3a5f' : 'transparent'}`,
                color: activeTab === tab.key ? '#1e3a5f' : '#64748b',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
              }}>
                <Icon name={tab.icon} size={15} color={activeTab === tab.key ? '#1e3a5f' : '#64748b'} />
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ padding: 20 }}>
            {activeTab === 'listings' && (
              books.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                  <Icon name="inbox" size={40} color="#cbd5e1" style={{ margin: '0 auto 8px' }} />
                  <p>No listings yet</p>
                  {isMe && <Link to="/sell" style={{ color: '#1e3a5f', fontWeight: 600, fontSize: 14, marginTop: 8, display: 'inline-block' }}>+ List your first book</Link>}
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
                  {books.map(book => <BookCard key={book._id} book={book} />)}
                </div>
              )
            )}
            {activeTab === 'reviews' && (
              ratings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                  <Icon name="star" size={40} color="#cbd5e1" style={{ margin: '0 auto 8px' }} />
                  <p>No reviews yet</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {ratings.map(r => (
                    <div key={r._id} style={{ background: '#f8fafc', borderRadius: 12, padding: 16, border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <div style={{
                          width: 36, height: 36, background: '#1e3a5f', borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700
                        }}>
                          {r.rater?.name?.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{r.rater?.name}</div>
                          <div style={{ fontSize: 11, color: '#94a3b8' }}>{timeSince(r.createdAt)}</div>
                        </div>
                        <div style={{ marginLeft: 'auto', display: 'flex', gap: 2 }}>
                          {Array.from({ length: 5 }, (_, i) => (
                            <Icon key={i} name={i < r.stars ? 'star' : 'starEmpty'} size={14} color={i < r.stars ? '#f59e0b' : '#e2e8f0'} />
                          ))}
                        </div>
                      </div>
                      {r.comment && <p style={{ fontSize: 14, color: '#64748b' }}>{r.comment}</p>}
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
