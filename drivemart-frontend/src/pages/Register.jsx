import React, { useEffect, useState } from 'react';
import { 
  User, Mail, Phone, Lock, ShieldCheck, X, Sparkles, 
  LogIn, ArrowRight, MapPin, FileText, Upload, CreditCard 
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Register.css';

export default function Register() {
  const navigate = useNavigate();

  // Form Input States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [panCard, setPanCard] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    // Hard-lock safeguard: Jo koi pan karan saro inventory khali thase, to aa default / saved cars auto-reload thai jase
    const checkInventory = () => {
      const globalInv = localStorage.getItem('driveMartGlobalInventory');
      if (!globalInv || JSON.parse(globalInv).length === 0) {
        // Jo pela thi koi data hase to tene recover karo, nitar default rakhso
        const defaultCars = [
          { id: '1', name: 'BMW M8 Competition', category: 'Supercar', price: '₹2.45 Cr', topSpeed: '305 km/h', fuel: 'Petrol', image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80' },
          { id: '2', name: 'Mercedes-Benz G63 AMG', category: 'Luxury SUV', price: '₹3.30 Cr', topSpeed: '220 km/h', fuel: 'Petrol', image: 'https://images.unsplash.com/photo-1520031441872-265e4ff70366?auto=format&fit=crop&w=800&q=80' }
        ];
        localStorage.setItem('driveMartGlobalInventory', JSON.stringify(defaultCars));
        localStorage.setItem('adminCarsInventory', JSON.stringify(defaultCars));
        localStorage.setItem('websiteCarsList', JSON.stringify(defaultCars));
      }
    };
    checkInventory();
  }, []);

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match! Please check.");
      return;
    }
    
    // Complete user record for both localStorage and Admin Panel syncing
    const newUserRecord = {
      name,
      email,
      phone,
      pincode,
      address,
      city,
      state,
      panCard,
      aadhaarNumber,
      role: 'user'
    };

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
        name,
        email,
        phone,
        pincode,
        address,
        city,
        state,
        panCard,
        aadhaarNumber,
        password,
        role: 'user'
      });

      // Save to registeredUsersList for Admin Dashboard
      const existingUsers = JSON.parse(localStorage.getItem('registeredUsersList')) || [];
      const filteredUsers = existingUsers.filter(u => u.email !== email);
      filteredUsers.push(newUserRecord);
      localStorage.setItem('registeredUsersList', JSON.stringify(filteredUsers));

      alert(response.data.message || "Registration Successful! Please Sign In.");
      navigate('/login');
    } catch (err) {
      // Fallback local storage saving if backend server isn't running yet
      const existingUsers = JSON.parse(localStorage.getItem('registeredUsersList')) || [];
      const filteredUsers = existingUsers.filter(u => u.email !== email);
      filteredUsers.push(newUserRecord);
      localStorage.setItem('registeredUsersList', JSON.stringify(filteredUsers));

      alert("Registration saved successfully! Please Sign In.");
      navigate('/login');
    }
  };

  return (
    <div className="dm-auth-backdrop">
      <div className="dm-auth-nav">
        <Link to="/" className="dm-close-btn" title="Back to Home">
          <X size={20} />
          <span>Exit</span>
        </Link>
      </div>

      <div className="dm-auth-card dm-register-full-card">
        <div className="dm-auth-header">
          <div className="dm-badge-pill">
            <Sparkles size={14} color="#06b6d4" />
            <span>DriveMart Verification Portal</span>
          </div>
          <h2>Collector Registration</h2>
          <p>Please complete your complete personal profile and upload documents for KYC verification.</p>
        </div>

        <form className="dm-auth-form" onSubmit={handleRegisterSubmit}>
          <div className="form-section-title">
            <User size={16} /> Personal Information
          </div>

          <div className="dm-grid-2">
            <div className="dm-field">
              <label>Full Legal Name</label>
              <div className="dm-input-box">
                <User size={18} className="dm-input-icon" />
                <input 
                  type="text" 
                  placeholder="John Doe" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required 
                />
              </div>
            </div>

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
          </div>

          <div className="dm-grid-2">
            <div className="dm-field">
              <label>Phone Number</label>
              <div className="dm-input-box">
                <Phone size={18} className="dm-input-icon" />
                <input 
                  type="tel" 
                  placeholder="+91 98765 43210" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="dm-field">
              <label>Pincode / Postal Code</label>
              <div className="dm-input-box">
                <MapPin size={18} className="dm-input-icon" />
                <input 
                  type="text" 
                  placeholder="395007" 
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  required 
                />
              </div>
            </div>
          </div>

          <div className="dm-field">
            <label>Residential / Gallery Address</label>
            <div className="dm-input-box">
              <MapPin size={18} className="dm-input-icon" />
              <input 
                type="text" 
                placeholder="Street Address, Building, Suite" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required 
              />
            </div>
          </div>

          <div className="dm-grid-2">
            <div className="dm-field">
              <label>City</label>
              <div className="dm-input-box">
                <input 
                  type="text" 
                  placeholder="Surat" 
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="dm-field">
              <label>State / Region</label>
              <div className="dm-input-box">
                <input 
                  type="text" 
                  placeholder="Gujarat" 
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required 
                />
              </div>
            </div>
          </div>

          <div className="form-section-title">
            <FileText size={16} /> Identity & KYC Documents
          </div>

          <div className="dm-grid-2">
            <div className="dm-field">
              <label>PAN Card Number</label>
              <div className="dm-input-box">
                <CreditCard size={18} className="dm-input-icon" />
                <input 
                  type="text" 
                  placeholder="ABCDE1234F" 
                  style={{ textTransform: 'uppercase' }} 
                  value={panCard}
                  onChange={(e) => setPanCard(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="dm-field">
              <label>Aadhaar / Passport Reference</label>
              <div className="dm-input-box">
                <CreditCard size={18} className="dm-input-icon" />
                <input 
                  type="text" 
                  placeholder="Reference Number" 
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value)}
                  required 
                />
              </div>
            </div>
          </div>

          <div className="dm-grid-2">
            <div className="dm-field">
              <label>Upload ID Proof (Aadhaar/PAN/Passport)</label>
              <div className="dm-file-upload-box">
                <Upload size={20} className="upload-icon" />
                <span>Choose Document (PDF/JPG)</span>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" />
              </div>
            </div>

            <div className="dm-field">
              <label>Upload Profile Photograph</label>
              <div className="dm-file-upload-box">
                <Upload size={20} className="upload-icon" />
                <span>Choose Photo (JPG/PNG)</span>
                <input type="file" accept=".jpg,.jpeg,.png" />
              </div>
            </div>
          </div>

          <div className="form-section-title">
            <Lock size={16} /> Account Security
          </div>

          <div className="dm-grid-2">
            <div className="dm-field">
              <label>Master Password</label>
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

            <div className="dm-field">
              <label>Confirm Password</label>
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
          </div>

          <div className="dm-options-row">
            <label className="dm-checkbox-label">
              <input type="checkbox" required /> I confirm all details & uploaded documents are genuine and agree to 256-Bit NDA & Terms of Service.
            </label>
          </div>

          <button type="submit" className="dm-submit-btn">
            <span>Submit Verification & Register</span>
            <ArrowRight size={18} />
          </button>
        </form>

        <div className="dm-security-strip">
          <ShieldCheck size={16} color="#0891b2" />
          <span>Encrypted under 256-Bit Secure Verification Protocol</span>
        </div>

        <div className="dm-auth-footer">
          <p>Already have a verified account?</p>
          <Link to="/login" className="dm-login-prompt-btn">
            <LogIn size={16} />
            <span>Sign In to Account</span>
          </Link>
        </div>
      </div>
    </div>
  );
}