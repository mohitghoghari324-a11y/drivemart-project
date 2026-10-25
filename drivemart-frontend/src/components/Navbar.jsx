import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  // Check login status and update profile after login/logout
  useEffect(() => {
    const checkLogin = () => {
      const role = localStorage.getItem('role');
      const name = localStorage.getItem('name') || '';

      setIsLoggedIn(role === 'user' || role === 'admin');
      setUserName(name);
      setUserRole(role || '');
    };

    checkLogin();

    // Update if localStorage changes in another browser tab
    window.addEventListener('storage', checkLogin);

    // Custom event for login/logout updates in the same tab
    window.addEventListener('authChanged', checkLogin);

    return () => {
      window.removeEventListener('storage', checkLogin);
      window.removeEventListener('authChanged', checkLogin);
    };
  }, [location.pathname]);

  // Open the correct dashboard when profile avatar is clicked
  const handleProfileClick = () => {
    setDropdownOpen(false);

    const role = localStorage.getItem('role');

    if (role === 'admin') {
      navigate('/admin-dashboard');
    } else if (role === 'user') {
      navigate('/user-panel');
    } else {
      navigate('/login');
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('role');
    localStorage.removeItem('name');
    localStorage.removeItem('email');
    localStorage.removeItem('phone');
    localStorage.removeItem('city');

    setIsLoggedIn(false);
    setUserName('');
    setUserRole('');
    setDropdownOpen(false);

    window.dispatchEvent(new Event('authChanged'));

    navigate('/');
  };

  // Get the first letter of the user's name
  const firstLetter = userName.trim()
    ? userName.trim().charAt(0).toUpperCase()
    : userRole === 'admin'
      ? 'A'
      : 'U';

  return (
    <nav className="navbar">
      {/* Logo */}
      <Link to="/" className="nav-logo">
        <span>🚗 DriveMart</span>
      </Link>

      {/* Main Menu */}
      <ul className="nav-links">
        <li>
          <Link to="/">Home</Link>
        </li>

        <li>
          <Link to="/car">Buy Car</Link>
        </li>

        <li>
          <Link to="/about">About</Link>
        </li>

        <li>
          <Link to="/contact">Contact</Link>
        </li>

        {/* Show Login/Register only when logged out */}
        {!isLoggedIn && (
          <li>
            <Link to="/login" className="login-btn">
              Login / Register
            </Link>
          </li>
        )}

        {/* Profile button and dropdown when logged in */}
        {isLoggedIn && (
          <li className="dropdown-container">
            <div className="profile-actions">
              <button
                type="button"
                className="profile-avatar"
                onClick={handleProfileClick}
                title={
                  userRole === 'admin'
                    ? 'Open Admin Dashboard'
                    : 'Open User Dashboard'
                }
                aria-label="Open dashboard"
              >
                {firstLetter}
              </button>

              <button
                type="button"
                className="profile-menu-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-label="Open profile menu"
                aria-expanded={dropdownOpen}
              >
                &#9662;
              </button>
            </div>

            {dropdownOpen && (
              <div className="dropdown-menu">
                <div className="profile-info">
                  <span className="profile-name">
                    {userName || 'Welcome'}
                  </span>
                  <span className="profile-role">
                    {userRole === 'admin' ? 'Administrator' : 'User'}
                  </span>
                </div>

                <button
                  type="button"
                  className="dropdown-dashboard-btn"
                  onClick={handleProfileClick}
                >
                  {userRole === 'admin'
                    ? 'Admin Dashboard'
                    : 'User Dashboard'}
                </button>

                <button
                  type="button"
                  className="dropdown-logout-btn"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            )}
          </li>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;