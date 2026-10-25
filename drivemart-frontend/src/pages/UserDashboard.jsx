
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Mail, Phone, MapPin, Shield, CreditCard,
  LogOut, Edit3, Save, Activity, Award, FileText,
  Calendar, Users, Briefcase, Heart, Landmark,
  Car, AlertTriangle, Clock, LayoutDashboard, CarFront,
  Eye, ShoppingBag, RefreshCw
} from 'lucide-react';

import './UserDashboard.css';

const API_URL = `${import.meta.env.VITE_API_URL}/api/cars`;

export default function UserDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [testDrive, setTestDrive] = useState(null);
  const [wishlistCars, setWishlistCars] = useState([]);

  // Purchased cars
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState('');

  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone: '',
    altPhone: '',
    dob: '',
    gender: '',
    bloodGroup: '',
    occupation: '',
    address: '',
    pincode: '',
    city: '',
    state: '',
    panCard: '',
    aadhaarNumber: '',
    bankAccount: '',
    ifscCode: '',
    vehicleNumber: '',
    drivingLicense: '',
    emergencyName: '',
    emergencyPhone: '',
    role: ''
  });

  // ========================================
  // Load user profile and local data
  // ========================================
  useEffect(() => {
    setUserData({
      name: localStorage.getItem('name') || '',
      email: localStorage.getItem('email') || '',
      phone: localStorage.getItem('phone') || '',
      altPhone: localStorage.getItem('altPhone') || '',
      dob: localStorage.getItem('dob') || '',
      gender: localStorage.getItem('gender') || '',
      bloodGroup: localStorage.getItem('bloodGroup') || '',
      occupation: localStorage.getItem('occupation') || '',
      address: localStorage.getItem('address') || '',
      pincode: localStorage.getItem('pincode') || '',
      city: localStorage.getItem('city') || '',
      state: localStorage.getItem('state') || '',
      panCard: localStorage.getItem('panCard') || '',
      aadhaarNumber: localStorage.getItem('aadhaarNumber') || '',
      bankAccount: localStorage.getItem('bankAccount') || '',
      ifscCode: localStorage.getItem('ifscCode') || '',
      vehicleNumber: localStorage.getItem('vehicleNumber') || '',
      drivingLicense: localStorage.getItem('drivingLicense') || '',
      emergencyName: localStorage.getItem('emergencyName') || '',
      emergencyPhone: localStorage.getItem('emergencyPhone') || '',
      role: localStorage.getItem('role') || 'user'
    });

    const savedDrive = localStorage.getItem('testDriveData');

    if (savedDrive) {
      try {
        setTestDrive(JSON.parse(savedDrive));
      } catch (error) {
        console.error('Error loading test drive data:', error);
      }
    }

    try {
      const savedWishlist = JSON.parse(
        localStorage.getItem('userWishlistCars') || '[]'
      );

      setWishlistCars(
        Array.isArray(savedWishlist) ? savedWishlist : []
      );
    } catch (error) {
      console.error('Error loading wishlist:', error);
      setWishlistCars([]);
    }
  }, []);

  // ========================================
  // Fetch purchases from MongoDB
  // ========================================
  const fetchBookings = async () => {
    const email = (
      localStorage.getItem('email') || ''
    ).trim();

    if (!email) {
      setBookings([]);
      setBookingsError(
        'User email not found. Please log in again.'
      );
      return;
    }

    setBookingsLoading(true);
    setBookingsError('');

    try {
      const response = await fetch(
        `${API_URL}/my-purchases/${encodeURIComponent(email)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to load your bookings.'
        );
      }

      setBookings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Fetch bookings error:', error);

      setBookingsError(
        error.message ||
        'Unable to connect to the server. Please try again.'
      );
    } finally {
      setBookingsLoading(false);
    }
  };

  // Fetch when My Bookings tab opens
  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    }
  }, [activeTab]);

  // ========================================
  // Handle profile changes
  // ========================================
  const handleChange = (e) => {
    setUserData((previousData) => ({
      ...previousData,
      [e.target.name]: e.target.value
    }));
  };

  // ========================================
  // Save profile
  // ========================================
  const handleSave = () => {
    localStorage.setItem('name', userData.name);
    localStorage.setItem('phone', userData.phone);
    localStorage.setItem('altPhone', userData.altPhone);
    localStorage.setItem('dob', userData.dob);
    localStorage.setItem('gender', userData.gender);
    localStorage.setItem('bloodGroup', userData.bloodGroup);
    localStorage.setItem('occupation', userData.occupation);
    localStorage.setItem('address', userData.address);
    localStorage.setItem('pincode', userData.pincode);
    localStorage.setItem('city', userData.city);
    localStorage.setItem('state', userData.state);
    localStorage.setItem('panCard', userData.panCard);
    localStorage.setItem('bankAccount', userData.bankAccount);
    localStorage.setItem('ifscCode', userData.ifscCode);
    localStorage.setItem('vehicleNumber', userData.vehicleNumber);
    localStorage.setItem('drivingLicense', userData.drivingLicense);
    localStorage.setItem('emergencyName', userData.emergencyName);
    localStorage.setItem('emergencyPhone', userData.emergencyPhone);

    alert('Profile records updated successfully!');
    setIsEditing(false);
  };

  // ========================================
  // Logout
  // ========================================
  const handleLogout = () => {
    localStorage.removeItem('role');
    localStorage.removeItem('name');
    localStorage.removeItem('email');
    localStorage.removeItem('phone');
    localStorage.removeItem('city');

    navigate('/login');
  };

  // ========================================
  // Format car price
  // ========================================
  const formatPrice = (price) => {
    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice)) {
      return price || 'Price unavailable';
    }

    return `₹${numericPrice.toLocaleString('en-IN')}`;
  };

  // ========================================
  // Format purchase date
  // ========================================
  const formatPurchaseDate = (date) => {
    if (!date) {
      return 'Date unavailable';
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable';
    }

    return parsedDate.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="user-dashboard-layout">

      {/* ========================================
          LEFT SIDEBAR
      ======================================== */}
      <aside className="dashboard-sidebar">

        <div className="sidebar-brand">
          <Shield size={26} color="#06b6d4" />
          <span>DriveMart Panel</span>
        </div>

        <div className="sidebar-menu">

          <button
            className={`sidebar-link ${
              activeTab === 'overview' ? 'active' : ''
            }`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={18} />
            Overview & Stats
          </button>

          <button
            className={`sidebar-link ${
              activeTab === 'profile' ? 'active' : ''
            }`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={18} />
            Personal Details
          </button>

          <button
            className={`sidebar-link ${
              activeTab === 'testdrive' ? 'active' : ''
            }`}
            onClick={() => setActiveTab('testdrive')}
          >
            <CarFront size={18} />
            Test Drive Bookings
          </button>

          {/* NEW: MY BOOKINGS */}
          <button
            className={`sidebar-link ${
              activeTab === 'bookings' ? 'active' : ''
            }`}
            onClick={() => setActiveTab('bookings')}
          >
            <ShoppingBag size={18} />
            My Bookings ({bookings.length})
          </button>

          <button
            className={`sidebar-link ${
              activeTab === 'wishlist' ? 'active' : ''
            }`}
            onClick={() => setActiveTab('wishlist')}
          >
            <Heart size={18} />
            My Wishlist ({wishlistCars.length})
          </button>

        </div>

        {/* HOME AND LOGOUT */}
        <div className="sidebar-footer">

          <button
            type="button"
            onClick={() => navigate('/')}
            className="sidebar-home-btn"
          >
            <span className="home-icon">⌂</span>
            Go to Home
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-logout-btn"
          >
            <LogOut size={16} />
            Logout
          </button>

        </div>
      </aside>

      {/* ========================================
          MAIN CONTENT
      ======================================== */}
      <main className="dashboard-main-content">

        <header className="content-topbar">
          <div>
            <h2>
              Welcome back, {userData.name || 'User'}!
            </h2>

            <p>
              Manage your account settings and records.
            </p>
          </div>

          <div className="topbar-user-badge">
            <span className="badge-role">
              {(userData.role || 'user').toUpperCase()}
            </span>
          </div>
        </header>

        {/* ========================================
            TAB 1: OVERVIEW
        ======================================== */}
        {activeTab === 'overview' && (
          <div className="tab-pane">

            <div className="profile-banner-card">
              <div className="profile-avatar-large">
                <User size={45} color="#06b6d4" />
              </div>

              <div className="profile-banner-info">
                <h2>{userData.name}</h2>
                <p>{userData.email}</p>

                <span className="badge-role">
                  {(userData.role || 'user').toUpperCase()}
                </span>
              </div>
            </div>

            <div className="user-stats-grid">

              <div className="stat-box">
                <Activity size={24} color="#06b6d4" />

                <div>
                  <h4>Account Status</h4>
                  <p className="text-active">
                    Verified & Active
                  </p>
                </div>
              </div>

              <div className="stat-box">
                <Award size={24} color="#10b981" />

                <div>
                  <h4>KYC Verification</h4>
                  <p className="text-active">
                    Approved Record
                  </p>
                </div>
              </div>

              <div className="stat-box">
                <ShoppingBag size={24} color="#8b5cf6" />

                <div>
                  <h4>Cars Purchased</h4>
                  <p className="text-active">
                    {bookings.length} Car(s)
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ========================================
            TAB 2: PERSONAL DETAILS
        ======================================== */}
        {activeTab === 'profile' && (
          <div className="tab-pane">

            <div className="profile-details-section">

              <div className="section-title-row">
                <div>
                  <h3>Complete Registration & KYC Records</h3>

                  <p>
                    View or update your personal, address, vehicle,
                    emergency, and bank details.
                  </p>
                </div>

                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="btn-edit-profile"
                >
                  <Edit3 size={16} />
                  {isEditing ? 'Cancel Edit' : 'Edit Details'}
                </button>
              </div>

              {/* PERSONAL INFORMATION */}
              <h4 className="form-section-heading">
                <User size={16} />
                Personal & Demographic Information
              </h4>

              <div className="details-grid-form">

                <div className="form-group">
                  <label>
                    <User size={14} /> Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={userData.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Mail size={14} /> Email Address (Locked)
                  </label>

                  <input
                    type="email"
                    value={userData.email}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Phone size={14} /> Primary Phone
                  </label>

                  <input
                    type="text"
                    name="phone"
                    value={userData.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Phone size={14} /> Alternate Phone
                  </label>

                  <input
                    type="text"
                    name="altPhone"
                    value={userData.altPhone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Optional"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Calendar size={14} /> Date of Birth
                  </label>

                  <input
                    type="date"
                    name="dob"
                    value={userData.dob}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Users size={14} /> Gender
                  </label>

                  <input
                    type="text"
                    name="gender"
                    value={userData.gender}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Male / Female / Other"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Heart size={14} /> Blood Group
                  </label>

                  <input
                    type="text"
                    name="bloodGroup"
                    value={userData.bloodGroup}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="e.g. O+"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Briefcase size={14} /> Occupation
                  </label>

                  <input
                    type="text"
                    name="occupation"
                    value={userData.occupation}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter occupation"
                  />
                </div>

              </div>

              {/* ADDRESS */}
              <h4
                className="form-section-heading"
                style={{ marginTop: '30px' }}
              >
                <MapPin size={16} />
                Residential Address & Location
              </h4>

              <div className="details-grid-form">

                <div className="form-group full-width">
                  <label>
                    <MapPin size={14} /> Street Address
                  </label>

                  <input
                    type="text"
                    name="address"
                    value={userData.address}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="form-group">
                  <label>City</label>

                  <input
                    type="text"
                    name="city"
                    value={userData.city}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="form-group">
                  <label>State</label>

                  <input
                    type="text"
                    name="state"
                    value={userData.state}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="form-group">
                  <label>
                    <MapPin size={14} /> Pincode
                  </label>

                  <input
                    type="text"
                    name="pincode"
                    value={userData.pincode}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

              </div>

              {/* VEHICLE INFORMATION */}
              <h4
                className="form-section-heading"
                style={{ marginTop: '30px' }}
              >
                <Car size={16} />
                Vehicle & Driving Credentials
              </h4>

              <div className="details-grid-form">

                <div className="form-group">
                  <label>
                    <Car size={14} /> Vehicle Registration No.
                  </label>

                  <input
                    type="text"
                    name="vehicleNumber"
                    value={userData.vehicleNumber}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="e.g. GJ-05-AB-1234"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <FileText size={14} /> Driving License Number
                  </label>

                  <input
                    type="text"
                    name="drivingLicense"
                    value={userData.drivingLicense}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter DL Number"
                  />
                </div>

              </div>

              {/* EMERGENCY CONTACT */}
              <h4
                className="form-section-heading"
                style={{ marginTop: '30px' }}
              >
                <AlertTriangle size={16} />
                Emergency Contact Information
              </h4>

              <div className="details-grid-form">

                <div className="form-group">
                  <label>
                    <AlertTriangle size={14} /> Emergency Contact Name
                  </label>

                  <input
                    type="text"
                    name="emergencyName"
                    value={userData.emergencyName}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Family member name"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Phone size={14} /> Emergency Phone Number
                  </label>

                  <input
                    type="text"
                    name="emergencyPhone"
                    value={userData.emergencyPhone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="10-digit mobile number"
                  />
                </div>

              </div>

              {/* KYC AND FINANCIAL INFORMATION */}
              <h4
                className="form-section-heading"
                style={{ marginTop: '30px' }}
              >
                <CreditCard size={16} />
                KYC & Financial Payout Records
              </h4>

              <div className="details-grid-form">

                <div className="form-group">
                  <label>
                    <CreditCard size={14} /> PAN Card Number
                  </label>

                  <input
                    type="text"
                    name="panCard"
                    value={userData.panCard}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="form-group">
                  <label>
                    <FileText size={14} /> Aadhaar Reference
                  </label>

                  <input
                    type="text"
                    value={userData.aadhaarNumber}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Landmark size={14} /> Bank Account Number
                  </label>

                  <input
                    type="text"
                    name="bankAccount"
                    value={userData.bankAccount}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter Account No."
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Landmark size={14} /> IFSC Code
                  </label>

                  <input
                    type="text"
                    name="ifscCode"
                    value={userData.ifscCode}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="e.g. SBIN0001234"
                  />
                </div>

              </div>

              {isEditing && (
                <div
                  style={{
                    marginTop: '30px',
                    textAlign: 'right'
                  }}
                >
                  <button
                    onClick={handleSave}
                    className="btn-save-profile"
                  >
                    <Save size={16} />
                    Save All Changes
                  </button>
                </div>
              )}

            </div>
          </div>
        )}

        {/* ========================================
            TAB 3: TEST DRIVE BOOKINGS
        ======================================== */}
        {activeTab === 'testdrive' && (
          <div className="tab-pane">

            <div className="profile-details-section">

              <div className="section-title-row">
                <div>
                  <h3>🚗 My Test Drive Bookings</h3>

                  <p>
                    Track your scheduled car appointments.
                  </p>
                </div>
              </div>

              {testDrive ? (
                <div
                  className="details-grid-form"
                  style={{
                    background: '#f8fafc',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0'
                  }}
                >

                  <div className="form-group">
                    <label>Car Model</label>

                    <input
                      type="text"
                      value={testDrive.carName || ''}
                      disabled
                    />
                  </div>

                  <div className="form-group">
                    <label>Ex-Showroom Price</label>

                    <input
                      type="text"
                      value={testDrive.price || ''}
                      disabled
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <Clock size={14} /> Date & Time
                    </label>

                    <input
                      type="text"
                      value={testDrive.dateTime || ''}
                      disabled
                    />
                  </div>

                  <div className="form-group">
                    <label>Status</label>

                    <input
                      type="text"
                      value={testDrive.status || ''}
                      disabled
                      style={{
                        color: '#10b981',
                        fontWeight: 'bold'
                      }}
                    />
                  </div>

                </div>
              ) : (
                <p
                  style={{
                    color: '#64748b',
                    padding: '20px 0'
                  }}
                >
                  No test drive booked yet. Visit the Buy Car section
                  to schedule one!
                </p>
              )}

            </div>
          </div>
        )}

        {/* ========================================
            TAB 4: MY BOOKINGS
        ======================================== */}
        {activeTab === 'bookings' && (
          <div className="tab-pane">

            <div className="profile-details-section">

              <div className="section-title-row">
                <div>
                  <h3>
                    <ShoppingBag
                      size={23}
                      style={{
                        display: 'inline',
                        verticalAlign: 'middle',
                        marginRight: '8px'
                      }}
                    />
                    My Bookings
                  </h3>

                  <p>
                    View the cars you have purchased through DriveMart.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={fetchBookings}
                  disabled={bookingsLoading}
                  className="btn-edit-profile"
                >
                  <RefreshCw
                    size={16}
                    style={{
                      marginRight: '6px',
                      verticalAlign: 'middle'
                    }}
                  />

                  {bookingsLoading ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>

              {/* LOADING */}
              {bookingsLoading && (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '35px 15px',
                    color: '#64748b'
                  }}
                >
                  <RefreshCw
                    size={30}
                    style={{
                      marginBottom: '12px',
                      animation: 'spin 1s linear infinite'
                    }}
                  />

                  <p>Loading your bookings...</p>
                </div>
              )}

              {/* ERROR */}
              {!bookingsLoading && bookingsError && (
                <div
                  style={{
                    padding: '18px',
                    marginTop: '20px',
                    borderRadius: '12px',
                    color: '#b91c1c',
                    background: '#fef2f2',
                    border: '1px solid #fecaca'
                  }}
                >
                  <p>{bookingsError}</p>

                  <button
                    type="button"
                    onClick={fetchBookings}
                    style={{
                      marginTop: '10px',
                      padding: '9px 15px',
                      border: 'none',
                      borderRadius: '7px',
                      background: '#b91c1c',
                      color: '#ffffff',
                      cursor: 'pointer'
                    }}
                  >
                    Try Again
                  </button>
                </div>
              )}

              {/* EMPTY STATE */}
              {!bookingsLoading &&
                !bookingsError &&
                bookings.length === 0 && (
                  <div
                    style={{
                      background: '#f8fafc',
                      padding: '45px 20px',
                      textAlign: 'center',
                      borderRadius: '16px',
                      border: '1px solid #e2e8f0',
                      marginTop: '20px'
                    }}
                  >
                    <Car
                      size={48}
                      color="#94a3b8"
                      style={{ marginBottom: '15px' }}
                    />

                    <h3
                      style={{
                        color: '#0f172a',
                        marginBottom: '8px'
                      }}
                    >
                      No Bookings Yet
                    </h3>

                    <p
                      style={{
                        color: '#64748b',
                        marginBottom: '20px'
                      }}
                    >
                      Cars you purchase will appear here.
                    </p>

                    <button
                      type="button"
                      onClick={() => navigate('/buy-car')}
                      style={{
                        padding: '12px 22px',
                        background: '#0891b2',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                      }}
                    >
                      Explore Cars
                    </button>
                  </div>
                )}

              {/* PURCHASED CAR CARDS */}
              {!bookingsLoading &&
                !bookingsError &&
                bookings.length > 0 && (
                  <>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns:
                          'repeat(auto-fill, minmax(260px, 1fr))',
                        gap: '22px',
                        marginTop: '25px'
                      }}
                    >
                      {bookings.map((car) => (
                        <div
                          key={car._id || car.carId}
                          style={{
                            background: '#ffffff',
                            border: '1px solid #e2e8f0',
                            borderRadius: '16px',
                            overflow: 'hidden',
                            boxShadow: '0 5px 18px rgba(15,23,42,0.06)'
                          }}
                        >
                          {/* CAR IMAGE */}
                          <div
                            style={{
                              width: '100%',
                              height: '190px',
                              background: '#f1f5f9',
                              overflow: 'hidden'
                            }}
                          >
                            {car.image ? (
                              <img
                                src={car.image}
                                alt={car.name || 'Purchased car'}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover'
                                }}
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  height: '100%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                              >
                                <Car size={55} color="#94a3b8" />
                              </div>
                            )}
                          </div>

                          {/* CAR DETAILS */}
                          <div style={{ padding: '20px' }}>

                            <span
                              style={{
                                display: 'inline-block',
                                background: '#dcfce7',
                                color: '#166534',
                                padding: '5px 10px',
                                borderRadius: '20px',
                                fontSize: '12px',
                                fontWeight: 'bold'
                              }}
                            >
                              {car.status || 'Sold Out'}
                            </span>

                            <h3
                              style={{
                                color: '#0f172a',
                                fontSize: '20px',
                                margin: '12px 0 8px',
                                fontWeight: '800'
                              }}
                            >
                              {car.name || 'Car'}
                            </h3>

                            <p
                              style={{
                                color: '#16a34a',
                                fontSize: '21px',
                                fontWeight: '800',
                                marginBottom: '18px'
                              }}
                            >
                              {formatPrice(car.price)}
                            </p>

                            <div
                              style={{
                                borderTop: '1px solid #e2e8f0',
                                paddingTop: '14px'
                              }}
                            >
                              <p
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  color: '#64748b',
                                  fontSize: '13px',
                                  marginBottom: '8px'
                                }}
                              >
                                <Calendar size={16} />

                                <strong style={{ color: '#334155' }}>
                                  Purchase Date:
                                </strong>
                              </p>

                              <p
                                style={{
                                  color: '#334155',
                                  fontSize: '14px',
                                  marginBottom: '15px'
                                }}
                              >
                                {formatPurchaseDate(car.purchasedAt)}
                              </p>

                              <p
                                style={{
                                  color: '#64748b',
                                  fontSize: '13px',
                                  marginBottom: '15px'
                                }}
                              >
                                Booking ID: {car.carId || car._id}
                              </p>

                              <button
                                type="button"
                                onClick={() => {
                                  const carIdentifier = car.carId;

                                  if (carIdentifier) {
                                    navigate(
                                      `/car-details/${encodeURIComponent(carIdentifier)}`
                                    );
                                  }
                                }}
                                style={{
                                  width: '100%',
                                  padding: '11px',
                                  background: '#ffffff',
                                  border: '1.5px solid #0891b2',
                                  color: '#0891b2',
                                  fontWeight: 'bold',
                                  borderRadius: '8px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '7px'
                                }}
                              >
                                <Eye size={16} />
                                View Car Details
                              </button>

                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

            </div>
          </div>
        )}

        {/* ========================================
            TAB 5: MY WISHLIST
        ======================================== */}
        {activeTab === 'wishlist' && (
          <div className="tab-pane">

            <div className="profile-details-section">

              <div
                className="section-title-row"
                style={{ marginBottom: '25px' }}
              >
                <div>
                  <h3>❤️ My Favorite Cars</h3>

                  <p>
                    Cars you have liked from the Buy Car collection.
                  </p>
                </div>
              </div>

              {wishlistCars.length === 0 ? (
                <div
                  style={{
                    background: '#f8fafc',
                    padding: '50px',
                    textAlign: 'center',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0'
                  }}
                >
                  <Heart
                    size={48}
                    color="#cbd5e1"
                    style={{ marginBottom: '15px' }}
                  />

                  <h3
                    style={{
                      color: '#0f172a',
                      margin: '0 0 8px 0'
                    }}
                  >
                    Your Wishlist is Empty
                  </h3>

                  <p style={{ color: '#64748b' }}>
                    Explore cars on the Buy Car page and click the heart
                    icon to save them here.
                  </p>
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns:
                      'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '20px'
                  }}
                >
                  {wishlistCars.map((car) => (
                    <div
                      key={car.id}
                      style={{
                        background: '#ffffff',
                        borderRadius: '16px',
                        overflow: 'hidden',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
                      }}
                    >
                      <div
                        style={{
                          height: '160px',
                          background: '#0f172a'
                        }}
                      >
                        <img
                          src={car.image}
                          alt={car.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                        />
                      </div>

                      <div style={{ padding: '20px' }}>

                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            color: '#0891b2',
                            background: 'rgba(8,145,178,0.1)',
                            padding: '4px 8px',
                            borderRadius: '6px'
                          }}
                        >
                          {car.category}
                        </span>

                        <h3
                          style={{
                            fontSize: '1.2rem',
                            fontWeight: '800',
                            margin: '10px 0 6px 0',
                            color: '#0f172a'
                          }}
                        >
                          {car.name}
                        </h3>

                        <p
                          style={{
                            fontSize: '1rem',
                            fontWeight: '700',
                            color: '#16a34a',
                            marginBottom: '16px'
                          }}
                        >
                          {car.price}
                        </p>

                        <button
                          onClick={() =>
                            navigate(`/car-details/${car.id}`)
                          }
                          style={{
                            width: '100%',
                            padding: '10px',
                            background: 'transparent',
                            border: '1.5px solid #0891b2',
                            color: '#0891b2',
                            fontWeight: 'bold',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px'
                          }}
                        >
                          <Eye size={16} />
                          View Details
                        </button>

                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>
        )}

      </main>
    </div>
  );
}