import { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { formatPrice, formatDate } from '../utils/helpers';

const PaymentSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const tx = location.state?.transaction;
  const cashback = location.state?.cashback;

  useEffect(() => {
    if (!tx) {
      navigate('/listings');
    }
  }, [tx, navigate]);

  if (!tx) return null;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '60px 24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: 'white', borderRadius: 24, padding: 40, border: '1px solid #e2e8f0', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', maxWidth: 500, width: '100%', textAlign: 'center' }}>
        
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: '0 10px 25px rgba(16, 185, 129, 0.4)' }}>
          <Icon name="check" size={40} color="white" />
        </div>

        <h1 style={{ fontSize: 28, fontWeight: 900, color: '#1e293b', marginBottom: 8 }}>Payment Successful!</h1>
        <p style={{ color: '#64748b', fontSize: 15, marginBottom: 32 }}>Your transaction has been securely processed.</p>

        {cashback > 0 && (
          <div style={{ background: '#fef3c7', border: '1px dashed #f59e0b', borderRadius: 12, padding: '16px', marginBottom: 32, display: 'inline-block' }}>
            <span style={{ fontSize: 18, fontWeight: 800, color: '#b45309' }}>🎉 ₹{cashback.toFixed(2)} Cashback Earned!</span>
            <p style={{ fontSize: 13, color: '#92400e', marginTop: 4 }}>Added to your digital wallet automatically.</p>
          </div>
        )}

        <div style={{ background: '#f8fafc', borderRadius: 16, padding: 20, textAlign: 'left', marginBottom: 32 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>Transaction Details</h3>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, borderBottom: '1px solid #e2e8f0', paddingBottom: 12 }}>
            <span style={{ color: '#64748b' }}>Book</span>
            <span style={{ fontWeight: 600, color: '#1e293b' }}>{tx.book?.title}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, borderBottom: '1px solid #e2e8f0', paddingBottom: 12 }}>
            <span style={{ color: '#64748b' }}>Type</span>
            <span style={{ fontWeight: 600, color: '#1e293b', textTransform: 'uppercase' }}>{tx.type}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, borderBottom: '1px solid #e2e8f0', paddingBottom: 12 }}>
            <span style={{ color: '#64748b' }}>Amount Paid</span>
            <span style={{ fontWeight: 800, color: '#1e293b' }}>{formatPrice(tx.amount)}</span>
          </div>
          
          {tx.type === 'rental' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, borderBottom: '1px solid #e2e8f0', paddingBottom: 12 }}>
                <span style={{ color: '#64748b' }}>Rented On</span>
                <span style={{ fontWeight: 600, color: '#1e293b' }}>{formatDate(tx.rentedOn)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Due Date</span>
                <span style={{ fontWeight: 600, color: '#ef4444' }}>{formatDate(tx.dueDate)}</span>
              </div>
            </>
          )}
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/" style={{ flex: 1, padding: '14px', background: 'white', border: '2px solid #e2e8f0', borderRadius: 12, color: '#64748b', textDecoration: 'none', fontWeight: 700 }}>
            Go Home
          </Link>
          <Link to="/transactions" style={{ flex: 1, padding: '14px', background: '#1e3a5f', border: '2px solid #1e3a5f', borderRadius: 12, color: 'white', textDecoration: 'none', fontWeight: 700 }}>
            View Dashboard
          </Link>
        </div>

      </div>
    </div>
  );
};

export default PaymentSuccess;
