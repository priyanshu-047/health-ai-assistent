import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/adult', label: 'Adult Plan' },
    { to: '/child', label: 'Child Plan' },
    { to: '/medical-analyzer', label: 'Medical Analyzer' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-black/20 backdrop-blur-xl border-b border-white/10 mx-4 mt-4 rounded-2xl transition-all duration-300">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="transition-transform active:scale-95">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-tr from-teal-500 to-emerald-400 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(20,184,166,0.4)]">
              <span className="text-black font-bold text-xl">AI</span>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Health Assistant
            </h1>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden xl:flex items-center space-x-6">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className="text-gray-300 hover:text-teal-400 font-medium transition-all text-sm uppercase tracking-widest"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Auth */}
        <div className="hidden xl:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-2 text-gray-300 hover:text-teal-400 font-medium transition-all text-sm uppercase tracking-widest"
              >
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400 text-sm">{user.name}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-slate-400 hover:text-red-400 text-sm transition-colors"
              >
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-gray-300 hover:text-teal-400 font-medium transition-all text-sm uppercase tracking-widest"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-teal-500 hover:bg-teal-400 text-black font-bold text-sm px-4 py-2 rounded-xl transition-colors"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="xl:hidden text-white hover:text-teal-400 transition-colors"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="xl:hidden container mx-auto px-6 pb-4">
          <nav className="flex flex-col space-y-2 bg-black/80 backdrop-blur-2xl border border-white/10 rounded-2xl p-6 shadow-2xl">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className="text-gray-300 hover:text-teal-400 font-medium transition-colors py-3 px-4 rounded-lg hover:bg-white/5"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-white/10 pt-3 mt-1 space-y-2">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 text-gray-300 hover:text-teal-400 font-medium py-3 px-4 rounded-lg hover:bg-white/5"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left flex items-center gap-2 text-red-400 py-3 px-4 rounded-lg hover:bg-red-500/10"
                  >
                    <LogOut size={16} /> Logout ({user.name})
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block text-gray-300 hover:text-teal-400 py-3 px-4 rounded-lg hover:bg-white/5" onClick={() => setIsMenuOpen(false)}>
                    Login
                  </Link>
                  <Link to="/register" className="block bg-teal-500 hover:bg-teal-400 text-black font-bold py-3 px-4 rounded-xl text-center" onClick={() => setIsMenuOpen(false)}>
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
