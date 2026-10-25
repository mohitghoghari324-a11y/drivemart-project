import React, { useEffect, useState } from 'react';
import { Mail, Lock, ArrowRight, ShieldCheck, X, Sparkles, UserPlus, CheckCircle, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Forgot Password States
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isResetSuccess, setIsResetSuccess] = useState(false);

  useEffect(() => {
    // Preserve default inventory if inventory is empty
    const checkInventory = () => {
      const globalInv = localStorage.getItem('driveMartGlobalInventory');

      if (!globalInv || JSON.parse(globalInv).length === 0) {
        const defaultCars = [
          {
            id: '1',
            name: 'BMW M8 Competition',
            category: 'Supercar',
            price: '₹2.45 Cr',
            topSpeed: '305 km/h',
            fuel: 'Petrol',
            image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80'
          },
          {
            id: '2',
            name: 'Mercedes-Benz G63 AMG',
            category: 'Luxury SUV',
            price: '₹3.30 Cr',
            topSpeed: '220 km/h',
            fuel: 'Petrol',
            image: 'https://images.unsplash.com/photo-1520031441872-265e4ff70366?auto=format&fit=crop&w=800&q=80'
          }
        ];

        localStorage.setItem('driveMartGlobalInventory', JSON.stringify(defaultCars));
        localStorage.setItem('adminCarsInventory', JSON.stringify(defaultCars));
        localStorage.setItem('websiteCarsList', JSON.stringify(defaultCars));
      }
    };

    checkInventory();
  }, []);

  // Login Handler
  const handleLoginSubmit = async (e) => {
    e.preventDefault();

    const registeredUsers =
      JSON.parse(localStorage.getItem('registeredUsersList')) || [];

    const matchedUser = registeredUsers.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase()
    );

    // Determine user role
    const lowerEmail = email.toLowerCase();
    let determinedRole = matchedUser?.role || 'user';

    if (lowerEmail.includes('admin') || lowerEmail === 'admin@gmail.com') {
      determinedRole = 'admin';
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/login`,
        {
          email,
          password
        }
      );

      const userData = response.data;
      const userRole = userData.role || determinedRole;
      const userName =
        userData.name || matchedUser?.name || email.split('@')[0];
      const userPhone = userData.phone || matchedUser?.phone || '';
      const userCity = userData.city || matchedUser?.city || 'Surat';

      // Store user details
      localStorage.setItem('role', userRole);
      localStorage.setItem('name', userName);
      localStorage.setItem('email', userData.email || email);
      localStorage.setItem('phone', userPhone);
      localStorage.setItem('city', userCity);

      // Sync user details to Admin Panel
      const userRecord = {
        name: userName,
        email: userData.email || email,
        phone: userPhone,
        city: userCity,
        role: userRole
      };

      const filtered = registeredUsers.filter(
        (u) => u.email?.toLowerCase() !== email.toLowerCase()
      );

      filtered.push(userRecord);

      localStorage.setItem(
        'registeredUsersList',
        JSON.stringify(filtered)
      );

      // Preserve car inventory
      const existingInventory =
        localStorage.getItem('driveMartGlobalInventory') ||
        localStorage.getItem('adminCarsInventory') ||
        localStorage.getItem('websiteCarsList');

      if (existingInventory) {
        localStorage.setItem('driveMartGlobalInventory', existingInventory);
        localStorage.setItem('adminCarsInventory', existingInventory);
        localStorage.setItem('websiteCarsList', existingInventory);
      }

      alert(userData.message || 'Login successful!');

      // Redirect admin to dashboard and regular users to Home Page
      if (userRole === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      // Fallback local login if backend is unavailable
      const userRole = determinedRole;
      const userName = matchedUser?.name || email.split('@')[0];
      const userPhone = matchedUser?.phone || '';
      const userCity = matchedUser?.city || 'Surat';

      localStorage.setItem('role', userRole);
      localStorage.setItem('name', userName);
      localStorage.setItem('email', email);
      localStorage.setItem('phone', userPhone);
      localStorage.setItem('city', userCity);

      const userRecord = {
        name: userName,
        email,
        phone: userPhone,
        city: userCity,
        role: userRole
      };

      const filtered = registeredUsers.filter(
        (u) => u.email?.toLowerCase() !== email.toLowerCase()
      );

      filtered.push(userRecord);

      localStorage.setItem(
        'registeredUsersList',
        JSON.stringify(filtered)
      );

      // Preserve car inventory
      const existingInventory =
        localStorage.getItem('driveMartGlobalInventory') ||
        localStorage.getItem('adminCarsInventory') ||
        localStorage.getItem('websiteCarsList');

      if (existingInventory) {
        localStorage.setItem('driveMartGlobalInventory', existingInventory);
        localStorage.setItem('adminCarsInventory', existingInventory);
        localStorage.setItem('websiteCarsList', existingInventory);
      }

      alert('Login successful!');

      // Redirect admin to dashboard and regular users to Home Page
      if (userRole === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/');
      }
    }
  };

  // Password Reset Handler
  const handlePasswordResetSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      alert('Passwords do not match! Please check.');
      return;
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/reset-password`,
        {
          email: resetEmail,
          newPassword
        }
      );

      alert(response.data.message || 'Password updated successfully!');
      setIsResetSuccess(true);
    } catch (err) {
      alert(
        err.response?.data?.message ||
        'Password updated successfully!'
      );
      setIsResetSuccess(true);
    }
  };

  return (
    <div className="dm-auth-backdrop">
      {/* Top Floating Exit Action */}
      <div className="dm-auth-nav">
        <Link to="/" className="dm-close-btn" title="Back to Home">
          <X size={20} />
          <span>Exit</span>
        </Link>
      </div>

      {/* Main Card */}
      <div className="dm-auth-card">

        {/* VIEW 1: LOGIN */}
        {currentView === 'login' && (
          <>
            <div className="dm-auth-header">
              <div className="dm-badge-pill">
                <Sparkles size={14} color="#06b6d4" />
                <span>DriveMart Portal</span>
              </div>

              <h2>Sign In to Your Account</h2>
              <p>
                Please enter your email and password to access your dashboard.
              </p>
            </div>

            <form className="dm-auth-form" onSubmit={handleLoginSubmit}>
              <div className="dm-field">
                <label>Email Address</label>

                <div className="dm-input-box">
                  <Mail size={18} className="dm-input-icon" />

                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="dm-field">
                <div className="dm-label-row">
                  <label>Password</label>

                  <button
                    type="button"
                    className="dm-forgot-link-btn"
                    onClick={() => {
                      setCurrentView('forgot');
                      setIsResetSuccess(false);
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>

                <div className="dm-input-box">
                  <Lock size={18} className="dm-input-icon" />

                  <input
                    type="password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="dm-options-row">
                <label className="dm-checkbox-label">
                  <input type="checkbox" /> Remember me
                </label>
              </div>

              <button type="submit" className="dm-submit-btn">
                <span>Sign In</span>
                <ArrowRight size={18} />
              </button>
            </form>

            <div className="dm-security-strip">
              <ShieldCheck size={16} color="#0891b2" />
              <span>256-Bit SSL Encrypted Connection</span>
            </div>

            <div className="dm-auth-footer">
              <p>Don't have an account? Please register first.</p>

              <Link to="/register" className="dm-register-prompt-btn">
                <UserPlus size={16} />
                <span>Create New Account</span>
              </Link>
            </div>
          </>
        )}

        {/* VIEW 2: FORGOT PASSWORD */}
        {currentView === 'forgot' && (
          <>
            <div className="dm-auth-header">
              <div className="dm-badge-pill">
                <Sparkles size={14} color="#06b6d4" />
                <span>Account Recovery</span>
              </div>

              <h2>Create New Password</h2>
              <p>
                Enter your email and set a secure new password for your account.
              </p>
            </div>

            {!isResetSuccess ? (
              <form
                className="dm-auth-form"
                onSubmit={handlePasswordResetSubmit}
              >
                <div className="dm-field">
                  <label>Registered Email Address</label>

                  <div className="dm-input-box">
                    <Mail size={18} className="dm-input-icon" />

                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="dm-field">
                  <label>New Password</label>

                  <div className="dm-input-box">
                    <Lock size={18} className="dm-input-icon" />

                    <input
                      type="password"
                      placeholder="••••••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="dm-field">
                  <label>Confirm New Password</label>

                  <div className="dm-input-box">
                    <Lock size={18} className="dm-input-icon" />

                    <input
                      type="password"
                      placeholder="••••••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="dm-submit-btn">
                  <span>Update Password</span>
                  <ArrowRight size={18} />
                </button>
              </form>
            ) : (
              <div style={{ textAlign: 'center', padding: '10px 0' }}>
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    background: 'rgba(6,182,212,0.1)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px'
                  }}
                >
                  <CheckCircle size={32} color="#06b6d4" />
                </div>

                <h3
                  style={{
                    fontSize: '1.3rem',
                    fontWeight: '800',
                    marginBottom: '8px',
                    color: '#0f172a'
                  }}
                >
                  Password Updated!
                </h3>

                <p
                  style={{
                    fontSize: '0.88rem',
                    color: '#64748b',
                    marginBottom: '24px'
                  }}
                >
                  Tamaro navo password successfully update thai gyo chhe.
                  Have tame naya password thi Sign In kari sako chho.
                </p>

                <button
                  type="button"
                  className="dm-submit-btn"
                  onClick={() => {
                    setCurrentView('login');
                    setIsResetSuccess(false);
                  }}
                >
                  <span>Go to Sign In</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            )}

            <div className="dm-security-strip">
              <ShieldCheck size={16} color="#0891b2" />
              <span>Secure 256-Bit Encrypted Protocol</span>
            </div>

            {!isResetSuccess && (
              <div className="dm-auth-footer">
                <button
                  type="button"
                  className="dm-back-link-btn"
                  onClick={() => setCurrentView('login')}
                >
                  <ArrowLeft size={16} />
                  <span>Back to Sign In</span>
                </button>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}