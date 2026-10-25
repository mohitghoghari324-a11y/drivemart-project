import React from 'react';
import { Mail, Phone, MapPin, Clock, Send, Sparkles, ShieldCheck, ArrowUpRight } from 'lucide-react';
import './Contact.css';

export default function Contact() {
  return (
    <div className="editorial-contact-wrapper">
      
      {/* Editorial Hero Header */}
      <div className="editorial-hero">
        <div className="editorial-hero-glow"></div>
        <div className="container">
          <div className="editorial-badge">
            <Sparkles size={15} color="#0891b2" />
            <span>Private Concierge & Allocation Desk</span>
          </div>
          <h1 className="editorial-hero-title">
            Initiate Your Private <br />
            <span className="editorial-gradient-text">Acquisition Protocol</span>
          </h1>
          <p className="editorial-hero-subtitle">
            Our private client advisors operate with absolute discretion. Connect with our Surat flagship or Dubai sourcing bureau for confidential inquiries.
          </p>
        </div>
      </div>

      {/* Main Editorial Layout */}
      <div className="editorial-main-section">
        <div className="container">
          <div className="editorial-grid-layout">
            
            {/* Left Side: Editorial Info Modules */}
            <div className="editorial-info-side">
              <span className="editorial-section-tag">Direct Ateliers</span>
              <h2>Secure Communication Channels</h2>
              <p className="editorial-lead">
                Every transaction and client inquiry is protected under strict 256-bit NDA protocols and managed by senior curators.
              </p>

              <div className="editorial-modules-stack">
                <div className="editorial-module-card">
                  <div className="module-icon-box"><Phone size={20} color="#0891b2" /></div>
                  <div className="module-content">
                    <span className="module-label">Direct Concierge Line</span>
                    <h3>+91 98765 43210</h3>
                    <p>Encrypted voice line available 24/7 for verified collectors.</p>
                  </div>
                  <div className="module-arrow"><ArrowUpRight size={18} color="#64748b" /></div>
                </div>

                <div className="editorial-module-card">
                  <div className="module-icon-box"><Mail size={20} color="#0891b2" /></div>
                  <div className="module-content">
                    <span className="module-label">Secure Electronic Mail</span>
                    <h3>concierge@drivemart-luxury.com</h3>
                    <p>Direct portal for allocation dossiers and custom requests.</p>
                  </div>
                  <div className="module-arrow"><ArrowUpRight size={18} color="#64748b" /></div>
                </div>

                <div className="editorial-module-card">
                  <div className="module-icon-box"><MapPin size={20} color="#0891b2" /></div>
                  <div className="module-content">
                    <span className="module-label">Flagship Gallery</span>
                    <h3>Surat Tower, VIP Road, Vesu</h3>
                    <p>Private multi-story showroom built for secure viewings.</p>
                  </div>
                  <div className="module-arrow"><ArrowUpRight size={18} color="#64748b" /></div>
                </div>

                <div className="editorial-module-card">
                  <div className="module-icon-box"><Clock size={20} color="#0891b2" /></div>
                  <div className="module-content">
                    <span className="module-label">Operating Schedule</span>
                    <h3>Mon - Sat: 10:00 AM - 8:00 PM</h3>
                    <p>Sunday reserved exclusively for private track trials.</p>
                  </div>
                  <div className="module-arrow"><ArrowUpRight size={18} color="#64748b" /></div>
                </div>
              </div>
            </div>

            {/* Right Side: Editorial Booking Studio Form */}
            <div className="editorial-form-side">
              <div className="editorial-form-card">
                <div className="form-card-header-tag">
                  <ShieldCheck size={16} color="#0891b2" />
                  <span>Confidential Booking Form</span>
                </div>
                <h3>Request Private Viewing</h3>
                <p className="form-card-sub">Submit your particulars. Our senior curator will coordinate secure access within two hours.</p>

                <form className="editorial-form" onSubmit={(e) => e.preventDefault()}>
                  <div className="editorial-form-row">
                    <div className="editorial-field">
                      <label>Collector Name</label>
                      <input type="text" placeholder="Enter full name" required />
                    </div>
                    <div className="editorial-field">
                      <label>Direct Telephone</label>
                      <input type="tel" placeholder="+91 00000 00000" required />
                    </div>
                  </div>

                  <div className="editorial-field">
                    <label>Encrypted Email</label>
                    <input type="email" placeholder="collector@domain.com" required />
                  </div>

                  <div className="editorial-field">
                    <label>Target Marque / Allocation</label>
                    <select>
                      <option>Select Desired Hypercar</option>
                      <option>Porsche 911 Turbo S</option>
                      <option>Lamborghini Revuelto</option>
                      <option>Ferrari SF90 Stradale</option>
                      <option>Rolls-Royce Ghost</option>
                      <option>Bespoke Global Sourcing</option>
                    </select>
                  </div>

                  <div className="editorial-field">
                    <label>Custom Transport / Special Notes</label>
                    <textarea rows="4" placeholder="Specify enclosed trailer preferences or private viewing window..."></textarea>
                  </div>

                  <button type="submit" className="editorial-submit-btn">
                    <span>Dispatch Secure Request</span>
                    <Send size={16} />
                  </button>
                </form>
              </div>
            </div>

          </div>
        </div>
      </div>
      {/* Global Atelier Presence Section */}
      <div className="contact-map-strip">
        <div className="container">
          <div className="section-head-center">
            <span className="editorial-section-tag">Global Presence</span>
            <h2 className="section-main-title">Visit Our Flagship Ateliers</h2>
            <p className="section-sub-desc">Step into our secure private showrooms to inspect our curated hypercar portfolio.</p>
          </div>

          <div className="contact-locations-grid">
            <div className="contact-loc-card">
              <span className="loc-badge">Flagship Hub</span>
              <h3>Surat, Gujarat</h3>
              <p>DriveMart Luxury Tower, VIP Road, Vesu, Surat - 395007</p>
              <span className="loc-time">Mon - Sat: 10:00 AM - 8:00 PM</span>
            </div>

            <div className="contact-loc-card">
              <span className="loc-badge">Regional Gallery</span>
              <h3>Ahmedabad, Gujarat</h3>
              <p>Supercar Atrium, SG Highway, Bodakdev, Ahmedabad - 380054</p>
              <span className="loc-time">Mon - Sat: 10:30 AM - 7:30 PM</span>
            </div>

            <div className="contact-loc-card">
              <span className="loc-badge">International Desk</span>
              <h3>Dubai, UAE</h3>
              <p>The Platinum Galleria, Sheikh Zayed Road, Dubai - UAE</p>
              <span className="loc-time">By Private Appointment Only</span>
            </div>
          </div>
        </div>
      </div>
      {/* Confidentiality & Security Guarantee */}
      <div className="contact-security-strip">
        <div className="container">
          <div className="security-box">
            <div className="security-content">
              <h3>Strict Data & Collector Privacy</h3>
              <p>All communication, acquisition dossiers, and private viewing requests are safeguarded under enterprise-grade encryption and non-disclosure agreements.</p>
            </div>
            <div className="security-badge-pill">
              <span>256-Bit SSL Protected</span>
            </div>
          </div>
        </div>
      </div>
      {/* Elite Client Concierge Testimonial */}
      <div className="contact-testimonial-strip">
        <div className="container">
          <div className="concierge-quote-card">
            <div className="quote-symbol">“</div>
            <p className="concierge-quote-text">
              "The level of discretion, white-glove appointment coordination, and transparency maintained by the DriveMart team during my vehicle acquisition was nothing short of extraordinary."
            </p>
            <div className="concierge-author-info">
              <h4>Vikramsinh Jadeja</h4>
              <span>Private Hypercar Collector & Investor</span>
            </div>
          </div>
        </div>
      </div>
      {/* Interactive Sourcing Estimator Section */}
      <div className="contact-estimator-section">
        <div className="container">
          <div className="section-head-center">
            <span className="editorial-section-tag">Bespoke Tool</span>
            <h2 className="section-main-title">Instant Acquisition & Transport Estimator</h2>
            <p className="section-sub-desc">Configure your preferred delivery destination and transport protocol for instant logistical estimates.</p>
          </div>

          <div className="estimator-card-box">
            <div className="estimator-grid">
              <div className="estimator-field">
                <label>Select Destination Region</label>
                <select>
                  <option>Surat / Gujarat (Domestic Enclosed Transport)</option>
                  <option>Mumbai / Maharashtra (White-Glove Handover)</option>
                  <option>New Delhi NCR (Secure Trailer Dispatch)</option>
                  <option>Dubai, UAE (International Air Freight & Customs)</option>
                </select>
              </div>

              <div className="estimator-field">
                <label>Transport & Protection Protocol</label>
                <select>
                  <option>Fully Insured Enclosed Trailer Transport</option>
                  <option>VIP Air Freight with Armed Escort</option>
                  <option>Standard Secure Logistics</option>
                </select>
              </div>

              <div className="estimator-field">
                <label>Inspection Level</label>
                <select>
                  <option>200-Point Forensic Audit (Standard)</option>
                  <option>Bespoke Factory Restamp & Atelier Tune</option>
                </select>
              </div>
            </div>

            <div className="estimator-result-strip">
              <div className="result-info">
                <span>Estimated Handover Timeline:</span>
                <h4>7 to 14 Business Days (NDA Protected)</h4>
              </div>
              <button type="button" className="estimator-action-btn">Lock Logistics Quote</button>
            </div>
          </div>
        </div>
      </div>
      {/* Live VIP Calendar Slot Booking Section */}
      <div className="contact-calendar-section">
        <div className="container">
          <div className="section-head-center">
            <span className="editorial-section-tag">Direct Scheduling</span>
            <h2 className="section-main-title">Select Your Preferred Viewing Window</h2>
            <p className="section-sub-desc">Reserve an exclusive one-on-one session with our senior curators at our Surat flagship or via secure virtual link.</p>
          </div>

          <div className="calendar-grid-box">
            <div className="calendar-card-item">
              <span className="slot-badge available">Morning Session</span>
              <h3>10:00 AM - 12:30 PM</h3>
              <p>Ideal for detailed forensic inspection and private showroom walkthroughs.</p>
              <button type="button" className="slot-select-btn">Reserve Slot</button>
            </div>

            <div className="calendar-card-item active-slot">
              <span className="slot-badge priority">Afternoon VIP Slot</span>
              <h3>02:00 PM - 05:00 PM</h3>
              <p>Includes private test drive evaluation and bespoke customization briefing.</p>
              <button type="button" className="slot-select-btn active">Selected Window</button>
            </div>

            <div className="calendar-card-item">
              <span className="slot-badge available">Evening Session</span>
              <h3>05:30 PM - 08:00 PM</h3>
              <p>Reserved for international collectors and high-security NDA disclosures.</p>
              <button type="button" className="slot-select-btn">Reserve Slot</button>
            </div>
          </div>
        </div>
      </div>
      {/* Global Logistics & Escort Tracking Section */}
      <div className="contact-tracking-section">
        <div className="container">
          <div className="tracking-card-box">
            <div className="tracking-content">
              <span className="editorial-section-tag">Live Transit Hub</span>
              <h2>24/7 Enclosed Fleet & Escort Monitoring</h2>
              <p>Every supercar transit is monitored via satellite telemetry with dedicated armed security and real-time client access.</p>
            </div>
            <div className="tracking-action-box">
              <input type="text" placeholder="Enter Dossier Tracking ID..." className="tracking-input" />
              <button type="button" className="tracking-btn">Track Shipment</button>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}