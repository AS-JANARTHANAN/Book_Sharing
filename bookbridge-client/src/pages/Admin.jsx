import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Spinner from '../components/Spinner';
import Icon from '../components/Icon';
import { timeSince } from '../utils/helpers';

const Admin = ({ addToast }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user?.isAdmin) { navigate('/'); return; }
    fetchAll();
  }, [user]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, booksRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/listings')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.users || []);
      setBooks(booksRes.data.books || []);
    } catch { addToast?.('Error loading admin data', 'error'); }
    finally { setLoading(false); }
  };

  const deleteListing = async (id) => {
    if (!confirm('Delete this listing?')) return;
    try {
      await api.delete(`/admin/listings/${id}`);
      setBooks(prev => prev.filter(b => b._id !== id));
      addToast?.('Listing deleted', 'success');
    } catch { addToast?.('Error', 'error'); }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u._id !== id));
      addToast?.('User deleted', 'success');
    } catch { addToast?.('Error', 'error'); }
  };

  if (loading) return <Spinner />;

  const filteredBooks = books.filter(b =>
    !search || b.title?.toLowerCase().includes(search.toLowerCase()) ||
    b.seller?.name?.toLowerCase().includes(search.toLowerCase())
  );
  const filteredUsers = users.filter(u =>
    !search || u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const StatCard = ({ icon, value, label, color }) => (
    <div style={{
      background: 'white', borderRadius: 16, padding: '22px 20px',
      border: '1px solid #e2e8f0', boxShadow: '0 4px 15px rgba(0,0,0,0.04)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{
          width: 50, height: 50, borderRadius: 12,
          background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Icon name={icon} size={24} color={color} />
        </div>
        <div>
          <div style={{ fontSize: 26, fontWeight: 900, color: '#1e293b' }}>{value}</div>
          <div style={{ fontSize: 13, color: '#64748b' }}>{label}</div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { key: 'stats', label: 'Dashboard', icon: 'barChart' },
    { key: 'listings', label: `Listings (${books.length})`, icon: 'book' },
    { key: 'users', label: `Users (${users.length})`, icon: 'users' }
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1e3a5f, #2d5282)', padding: '40px 24px' }}>
        <div className="max-w-7xl mx-auto">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 52, height: 52, background: '#f59e0b', borderRadius: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Icon name="settings" size={26} color="#1e3a5f" />
            </div>
            <div>
              <h1 style={{ color: 'white', fontSize: 24, fontWeight: 900 }}>Admin Panel</h1>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>BookBridge Management</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto" style={{ padding: '24px 20px' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => { setActiveTab(tab.key); setSearch(''); }} style={{
              padding: '10px 20px', border: '1.5px solid',
              borderColor: activeTab === tab.key ? '#1e3a5f' : '#e2e8f0',
              borderRadius: 12, cursor: 'pointer', fontWeight: 700, fontSize: 14,
              background: activeTab === tab.key ? '#1e3a5f' : 'white',
              color: activeTab === tab.key ? 'white' : '#64748b',
              fontFamily: 'Inter, sans-serif',
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <Icon name={tab.icon} size={15} color={activeTab === tab.key ? 'white' : '#64748b'} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dashboard Stats */}
        {activeTab === 'stats' && stats && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
              <StatCard icon="users" value={stats.stats.totalUsers} label="Total Users" color="#3b82f6" />
              <StatCard icon="book" value={stats.stats.totalListings} label="Total Listings" color="#10b981" />
              <StatCard icon="list" value={stats.stats.totalTransactions} label="Transactions" color="#f59e0b" />
              <StatCard icon="calendar" value={stats.stats.rentals} label="Rentals" color="#8b5cf6" />
              <StatCard icon="tag" value={stats.stats.sales} label="Sales" color="#ef4444" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {/* Recent Listings */}
              <div style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                  <Icon name="book" size={18} color="#1e3a5f" />
                  <h3 style={{ fontWeight: 700, color: '#1e293b' }}>Recent Listings</h3>
                </div>
                {stats.recentListings?.map(b => (
                  <div key={b._id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f8fafc' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{b.title}</p>
                      <p style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Icon name="user" size={11} color="#94a3b8" /> {b.seller?.name}
                        <Icon name="mapPin" size={11} color="#94a3b8" style={{ marginLeft: 4 }} /> {b.location?.city}
                      </p>
                    </div>
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>{timeSince(b.createdAt)}</span>
                  </div>
                ))}
              </div>

              {/* New Users */}
              <div style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                  <Icon name="users" size={18} color="#1e3a5f" />
                  <h3 style={{ fontWeight: 700, color: '#1e293b' }}>New Users</h3>
                </div>
                {stats.recentUsers?.map(u => (
                  <div key={u._id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f8fafc' }}>
                    <div style={{
                      width: 36, height: 36, background: '#1e3a5f', borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontWeight: 700, fontSize: 14, flexShrink: 0
                    }}>{u.name?.charAt(0)}</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{u.name}</p>
                      <p style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Icon name="mail" size={11} color="#94a3b8" /> {u.email}
                      </p>
                    </div>
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>{timeSince(u.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Listings Table */}
        {activeTab === 'listings' && (
          <div>
            <div style={{ position: 'relative', marginBottom: 16 }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
                <Icon name="search" size={16} color="#94a3b8" />
              </span>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search listings by title or seller..."
                style={{
                  width: '100%', maxWidth: 400, padding: '10px 14px 10px 38px',
                  border: '2px solid #e2e8f0', borderRadius: 10, fontSize: 14,
                  outline: 'none', fontFamily: 'Inter, sans-serif'
                }} />
            </div>
            <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8fafc' }}>
                    {['Book', 'Seller', 'Type', 'Status', 'City', 'Date', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredBooks.map(b => (
                    <tr key={b._id} style={{ borderTop: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{b.title}</div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>{b.author}</div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#374151' }}>{b.seller?.name}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: '#dbeafe', color: '#1d4ed8', padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
                          {b.listingType}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{
                          background: b.status === 'available' ? '#d1fae5' : '#fee2e2',
                          color: b.status === 'available' ? '#065f46' : '#991b1b',
                          padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                          display: 'inline-flex', alignItems: 'center', gap: 4
                        }}>
                          <Icon name={b.status === 'available' ? 'checkCircle' : 'xCircle'} size={10} color={b.status === 'available' ? '#065f46' : '#991b1b'} />
                          {b.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>{b.location?.city}</td>
                      <td style={{ padding: '12px 16px', fontSize: 12, color: '#94a3b8' }}>{timeSince(b.createdAt)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <Link to={`/listings/${b._id}`} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#1e3a5f', fontWeight: 600, textDecoration: 'none' }}>
                            <Icon name="eyes" size={13} color="#1e3a5f" /> View
                          </Link>
                          <button onClick={() => deleteListing(b._id)} style={{
                            display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#ef4444',
                            fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer'
                          }}>
                            <Icon name="trash" size={13} color="#ef4444" /> Del
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredBooks.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                  <Icon name="inbox" size={32} color="#e2e8f0" style={{ margin: '0 auto 8px' }} />
                  <p>No listings found</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Users Table */}
        {activeTab === 'users' && (
          <div>
            <div style={{ position: 'relative', marginBottom: 16 }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
                <Icon name="search" size={16} color="#94a3b8" />
              </span>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search users by name or email..."
                style={{
                  width: '100%', maxWidth: 400, padding: '10px 14px 10px 38px',
                  border: '2px solid #e2e8f0', borderRadius: 10, fontSize: 14,
                  outline: 'none', fontFamily: 'Inter, sans-serif'
                }} />
            </div>
            <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8fafc' }}>
                    {['User', 'Email', 'City', 'Trust Score', 'Joined', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u._id} style={{ borderTop: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 34, height: 34, background: '#1e3a5f', borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'white', fontWeight: 700, fontSize: 13, flexShrink: 0
                          }}>{u.name?.charAt(0)}</div>
                          <div>
                            <span style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{u.name}</span>
                            {u.isAdmin && (
                              <span style={{ marginLeft: 6, background: '#fef3c7', color: '#92400e', padding: '1px 6px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>ADMIN</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>{u.email}</td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>{u.city || '—'}</td>
                      <td style={{ padding: '12px 16px' }}>
                        {u.trustScore > 0 ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#f59e0b', fontWeight: 700, fontSize: 14 }}>
                            <Icon name="star" size={13} color="#f59e0b" /> {u.trustScore}
                          </span>
                        ) : <span style={{ color: '#e2e8f0' }}>—</span>}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 12, color: '#94a3b8' }}>{timeSince(u.createdAt)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <Link to={`/profile/${u._id}`} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#1e3a5f', fontWeight: 600, textDecoration: 'none' }}>
                            <Icon name="eyes" size={13} color="#1e3a5f" /> View
                          </Link>
                          {!u.isAdmin && (
                            <button onClick={() => deleteUser(u._id)} style={{
                              display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#ef4444',
                              fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer'
                            }}>
                              <Icon name="trash" size={13} color="#ef4444" /> Del
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                  <Icon name="users" size={32} color="#e2e8f0" style={{ margin: '0 auto 8px' }} />
                  <p>No users found</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
