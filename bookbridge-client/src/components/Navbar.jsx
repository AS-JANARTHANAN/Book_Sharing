import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import Icon from './Icon';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropdownOpen(false);
  };

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5282 100%)',
      boxShadow: '0 2px 20px rgba(30,58,95,0.3)',
      position: 'sticky', top: 0, zIndex: 1000
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px' }}>
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" style={{ textDecoration: 'none' }}>
            <div style={{
              width: 36, height: 36, background: '#f59e0b', borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Icon name="book" size={20} color="#1e3a5f" />
            </div>
            <span style={{ color: 'white', fontWeight: 800, fontSize: 20, letterSpacing: '-0.5px' }}>
              Book<span style={{ color: '#f59e0b' }}>Bridge</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/listings" style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon name="search" size={15} color="rgba(255,255,255,0.85)" /> Browse Books
            </Link>
            {user && (
              <>
                <Link to="/sell" style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Icon name="plus" size={15} color="rgba(255,255,255,0.85)" /> List a Book
                </Link>
                <Link to="/wishlist" style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Icon name="heart" size={15} color="rgba(255,255,255,0.85)" /> Wishlist
                </Link>
              </>
            )}
          </div>

          {/* Auth Actions */}
          <div className="flex items-center gap-3">
            {!user ? (
              <>
                <Link to="/login"
                  style={{ color: 'white', textDecoration: 'none', fontSize: 14, fontWeight: 500, padding: '6px 16px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.3)' }}
                  className="hidden md:block">
                  Login
                </Link>
                <Link to="/register"
                  style={{ background: '#f59e0b', color: '#1e3a5f', textDecoration: 'none', fontSize: 14, fontWeight: 700, padding: '6px 16px', borderRadius: 8 }}>
                  Register
                </Link>
              </>
            ) : (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: 10, padding: '6px 12px', color: 'white', cursor: 'pointer', fontSize: 14
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(16, 185, 129, 0.2)', padding: '2px 8px', borderRadius: 20, color: '#a7f3d0', fontSize: 12, fontWeight: 700, marginRight: 8 }}>
                    <Icon name="briefcase" size={12} color="#a7f3d0" />
                    ₹{user.walletBalance?.toFixed(2) || '0.00'}
                  </div>
                  <div style={{
                    width: 28, height: 28, background: '#f59e0b', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 13, color: '#1e3a5f'
                  }}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:block">{user.name?.split(' ')[0]}</span>
                  <Icon name="chevronDown" size={12} color="rgba(255,255,255,0.8)" />
                </button>

                {dropdownOpen && (
                  <div style={{
                    position: 'absolute', right: 0, top: 48, background: 'white',
                    borderRadius: 12, boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                    minWidth: 210, overflow: 'hidden', zIndex: 1001
                  }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9' }}>
                      <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 14 }}>{user.name}</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{user.email}</div>
                    </div>
                    {[
                      { to: '/profile/me', label: 'My Profile', icon: 'user' },
                      { to: '/lister-dashboard', label: 'Lister Dashboard', icon: 'list' },
                      { to: '/sell', label: 'List a Book', icon: 'plus' },
                      { to: '/wishlist', label: 'Wishlist', icon: 'heart' },
                      { to: '/my-transactions', label: 'Transactions', icon: 'list' },
                      { to: '/swap', label: 'Swap Offers', icon: 'refreshCw' },
                      ...(user.isAdmin ? [{ to: '/admin', label: 'Admin Panel', icon: 'settings' }] : [])
                    ].map(item => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setDropdownOpen(false)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '10px 16px', color: '#374151', textDecoration: 'none',
                          fontSize: 14, borderBottom: '1px solid #f9fafb'
                        }}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <Icon name={item.icon} size={15} color="#64748b" />
                        {item.label}
                      </Link>
                    ))}
                    <button
                      onClick={handleLogout}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        width: '100%', textAlign: 'left', padding: '10px 16px',
                        color: '#ef4444', fontSize: 14, background: 'none', border: 'none', cursor: 'pointer'
                      }}
                      className="hover:bg-red-50 transition-colors"
                    >
                      <Icon name="logOut" size={15} color="#ef4444" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              <Icon name={menuOpen ? 'x' : 'menu'} size={22} color="white" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div style={{ paddingBottom: 12 }} className="md:hidden">
            {[
              { to: '/listings', label: 'Browse Books', icon: 'search' },
              ...(user ? [
                { to: '/sell', label: 'List a Book', icon: 'plus' },
                { to: '/lister-dashboard', label: 'Lister Dashboard', icon: 'list' },
                { to: '/wishlist', label: 'Wishlist', icon: 'heart' },
                { to: '/profile/me', label: 'My Profile', icon: 'user' },
                { to: '/my-transactions', label: 'Transactions', icon: 'list' },
                { to: '/swap', label: 'Swap Offers', icon: 'refreshCw' },
              ] : [
                { to: '/login', label: 'Login', icon: 'user' },
                { to: '/register', label: 'Register', icon: 'plus' },
              ])
            ].map(item => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 4px', color: 'rgba(255,255,255,0.85)', textDecoration: 'none', fontSize: 14
                }}
              >
                <Icon name={item.icon} size={16} color="rgba(255,255,255,0.85)" />
                {item.label}
              </Link>
            ))}
            {user && (
              <button onClick={handleLogout} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: 'none', border: 'none', color: '#fca5a5',
                padding: '10px 4px', fontSize: 14, cursor: 'pointer'
              }}>
                <Icon name="logOut" size={16} color="#fca5a5" />
                Logout
              </button>
            )}
          </div>
        )}
      </div>

      {dropdownOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 999 }} onClick={() => setDropdownOpen(false)} />
      )}
    </nav>
  );
};

export default Navbar;
