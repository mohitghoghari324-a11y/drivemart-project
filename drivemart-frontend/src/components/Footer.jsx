import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Phone, Mail, MapPin, ArrowRight } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer-container">
      <div className="footer-content">
        
        {/* Brand Info Column */}
        <div className="footer-col">
          <div className="footer-brand">
            <Car size={28} color="#06b6d4" />
            <span>DriveMart</span>
          </div>
          <p className="footer-desc">
            Your ultimate destination for world-class luxury supercars, hypercars, and bespoke SUVs. Experience unmatched elegance and elite performance.
          </p>
          <div className="footer-contact-info">
            <p><Phone size={16} /> +91 98765 43210</p>
            <p><Mail size={16} /> concierge@drivemart.com</p>
            <p><MapPin size={16} /> Surat, Gujarat, India</p>
          </div>
        </div>

        {/* Quick Links Column */}
        <div className="footer-col">
          <h3>Quick Links</h3>
          <ul className="footer-links">
            <li><Link to="/">Home Showcase</Link></li>
            <li><Link to="/cars">Buy Luxury Cars</Link></li>
            <li><Link to="/cars">Test Drive Booking</Link></li>
            <li><Link to="/cars">Financing Options</Link></li>
          </ul>
        </div>

        {/* Luxury Brands Column */}
        <div className="footer-col">
          <h3>Luxury Marques</h3>
          <ul className="footer-links">
            <li><span>BMW M-Series</span></li>
            <li><span>Mercedes-AMG</span></li>
            <li><span>Range Rover Autobiography</span></li>
            <li><span>Porsche Turbo S</span></li>
            <li><span>Ferrari & Rolls-Royce</span></li>
          </ul>
        </div>

        {/* Working Hours Column */}
        <div className="footer-col">
          <h3>Showroom Hours</h3>
          <p className="footer-hours-text">Monday – Saturday</p>
          <p className="footer-hours-time">09:00 AM – 08:00 PM</p>
          
          <p className="footer-hours-text" style={{ marginTop: '16px' }}>Sunday (VIP Visits)</p>
          <p className="footer-hours-time">By Appointment Only</p>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} DriveMart Luxury Showroom. All Rights Reserved.</p>
        <div className="footer-bottom-links">
          <span>Privacy Policy</span>
          <span>Terms of Service</span>
          <span>Security</span>
        </div>
      </div>
    </footer>
  );
}