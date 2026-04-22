import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Icon from '../components/Icon';
import { formatDate } from '../utils/helpers';

const ListerDashboard = ({ addToast }) => {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    Promise.all([
      api.get(`/books/user/${user._id}`),
      api.get('/transactions/me')
    ])
    .then(([booksRes, txRes]) => {
      setBooks(booksRes.data);
      // Filter transactions to only those where user is the seller
      setTransactions(txRes.data.filter(t => t.seller?._id === user._id));
    })
    .catch(() => addToast?.('Error loading dashboard', 'error'))
    .finally(() => setLoading(false));
  }, [user, addToast]);

  if (loading) return <Spinner />;

  // Get active rentals (ongoing where user is seller)
  const activeRentals = transactions.filter(t => t.type === 'rental' && t.status === 'ongoing');
  
  // Bonus progress logic
  const rentalsThisMonth = user?.rentalsThisMonth || 0;
  const progressPercent = Math.min((rentalsThisMonth / 10) * 100, 100);

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <div style={{ background: 'linear-gradient(135deg, #047857, #065f46)', padding: '40px 24px' }}>
        <div className="max-w-5xl mx-auto">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, background: 'rgba(255,255,255,0.1)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="user" size={22} color="white" />
            </div>
            <div>
              <h1 style={{ color: 'white', fontSize: 28, fontWeight: 900 }}>Lister Dashboard</h1>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>Manage your shared books and track rentals</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto" style={{ padding: '32px 24px' }}>
        
        {/* Top Stats & Bonus Tracker */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, marginBottom: 32 }}>
          
          <div style={{ background: 'white', borderRadius: 16, padding: 24, border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Monthly Rental Bonus</h3>
              <div style={{ background: '#fef3c7', color: '#d97706', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 800 }}>
                ₹100 Reward
              </div>
            </div>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 16 }}>Rent out 10 books in a month to earn a ₹100 bonus to your wallet!</p>
            
            <div style={{ height: 8, background: '#e2e8f0', borderRadius: 4, marginBottom: 12, overflow: 'hidden' }}>
              <div style={{ height: '100%', background: '#059669', width: `${progressPercent}%`, transition: 'width 0.5s' }}></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
              <span style={{ color: '#059669' }}>{rentalsThisMonth} / 10 Rentals</span>
              <span style={{ color: '#64748b' }}>{10 - rentalsThisMonth > 0 ? `${10 - rentalsThisMonth} to go` : 'Goal Reached!'}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ flex: 1, background: 'white', borderRadius: 16, padding: 24, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <span style={{ fontSize: 32, fontWeight: 900, color: '#1e3a5f' }}>{books.length}</span>
              <span style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>Total Books Listed</span>
            </div>
            <div style={{ flex: 1, background: 'white', borderRadius: 16, padding: 24, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <span style={{ fontSize: 32, fontWeight: 900, color: '#059669' }}>{activeRentals.length}</span>
              <span style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>Active Rentals Out</span>
            </div>
          </div>

        </div>

        {/* Active Rentals Out */}
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1e293b', marginBottom: 16 }}>Books Currently Rented Out</h2>
        {activeRentals.length === 0 ? (
          <div style={{ background: 'white', borderRadius: 16, padding: 40, textAlign: 'center', border: '1px solid #e2e8f0', color: '#94a3b8' }}>
            <p>You have no books currently rented out.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {activeRentals.map(tx => (
              <div key={tx._id} style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ width: 60, height: 80, borderRadius: 8, background: '#f1f5f9', overflow: 'hidden', flexShrink: 0 }}>
                  {tx.book?.photos?.[0] ? <img src={tx.book.photos[0]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" /> : <div style={{ height:'100%', display:'flex', alignItems:'center', justifyContent:'center'}}><Icon name="bookOpen" size={24} color="#94a3b8"/></div>}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>{tx.book?.title}</h3>
                  <p style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>Rented to <strong>{tx.buyer?.name}</strong></p>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
                    <span style={{ color: '#64748b' }}>Out: {formatDate(tx.rentedOn)}</span>
                    <span style={{ color: new Date(tx.dueDate) < new Date() ? '#ef4444' : '#f59e0b', fontWeight: 600 }}>Due: {formatDate(tx.dueDate)}</span>
                  </div>
                  {tx.cancellationRequested && (
                    <div style={{ marginTop: 8, background: '#fef2f2', color: '#ef4444', padding: '6px 12px', borderRadius: 6, fontSize: 12, fontWeight: 600, display: 'inline-block' }}>
                      Cancellation Requested by Renter
                    </div>
                  )}
                </div>
                <Link to="/transactions" style={{ padding: '8px 16px', background: '#f1f5f9', color: '#1e3a5f', borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>
                  Manage in Transactions
                </Link>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default ListerDashboard;
