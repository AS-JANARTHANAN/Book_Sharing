import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import { useToast } from './hooks/useToast';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Listings from './pages/Listings';
import BookDetail from './pages/BookDetail';
import CreateListing from './pages/CreateListing';
import Profile from './pages/Profile';
import Wishlist from './pages/Wishlist';
import Transactions from './pages/Transactions';
import SwapOffers from './pages/SwapOffers';
import Admin from './pages/Admin';
import Checkout from './pages/Checkout';
import PaymentSuccess from './pages/PaymentSuccess';
import ListerDashboard from './pages/ListerDashboard';

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user?.isAdmin ? children : <Navigate to="/" replace />;
};

function AppInner() {
  const { toasts, addToast, removeToast } = useToast();

  return (
    <>
      <Toast toasts={toasts} removeToast={removeToast} />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home addToast={addToast} />} />
        <Route path="/login" element={<Login addToast={addToast} />} />
        <Route path="/register" element={<Register addToast={addToast} />} />
        <Route path="/listings" element={<Listings addToast={addToast} />} />
        <Route path="/listings/:id" element={<BookDetail addToast={addToast} />} />

        <Route path="/sell" element={<ProtectedRoute><CreateListing addToast={addToast} /></ProtectedRoute>} />
        <Route path="/profile/me" element={<ProtectedRoute><Profile addToast={addToast} /></ProtectedRoute>} />
        <Route path="/profile/:userId" element={<Profile addToast={addToast} />} />
        <Route path="/wishlist" element={<ProtectedRoute><Wishlist addToast={addToast} /></ProtectedRoute>} />
        <Route path="/my-transactions" element={<ProtectedRoute><Transactions addToast={addToast} /></ProtectedRoute>} />
        <Route path="/swap" element={<ProtectedRoute><SwapOffers addToast={addToast} /></ProtectedRoute>} />
        <Route path="/checkout/:id" element={<ProtectedRoute><Checkout addToast={addToast} /></ProtectedRoute>} />
        <Route path="/payment-success" element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />
        <Route path="/lister-dashboard" element={<ProtectedRoute><ListerDashboard addToast={addToast} /></ProtectedRoute>} />
        <Route path="/admin" element={<AdminRoute><Admin addToast={addToast} /></AdminRoute>} />

        {/* 404 */}
        <Route path="*" element={
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📖</div>
            <h1 style={{ fontSize: 32, fontWeight: 900, color: '#1e293b', marginBottom: 8 }}>Page Not Found</h1>
            <p style={{ color: '#64748b', marginBottom: 24 }}>The page you're looking for doesn't exist.</p>
            <a href="/" style={{
              background: '#1e3a5f', color: 'white', padding: '12px 24px',
              borderRadius: 10, textDecoration: 'none', fontWeight: 700
            }}>Go Home</a>
          </div>
        } />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
