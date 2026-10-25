import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import BuyCar from './pages/BuyCar';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard'; 
import CarDetails from './pages/CarDetails';
import ThankYou from './pages/ThankYou';

function AppLayout() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin-dashboard');
  const isThankYouRoute = location.pathname.startsWith('/thank-you');

  return (
    <>
      {!isAdminRoute && !isThankYouRoute && <Navbar />}
      <div style={{ minHeight: '80vh' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/buy-car" element={<BuyCar />} />
          <Route path="/car" element={<BuyCar />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Direct Admin Route (No ProtectedRoute crash issue) */}
          <Route path="/admin-dashboard" element={<AdminDashboard />} />

          {/* User & Dynamic Booking Routes */}
          <Route path="/user-panel" element={<UserDashboard />} />
          <Route path="/user-dashboard" element={<UserDashboard />} />
          <Route path="/car-details/:id" element={<CarDetails />} />
          <Route path="/thank-you" element={<ThankYou />} />
        </Routes>
      </div>
      {!isAdminRoute && !isThankYouRoute && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}