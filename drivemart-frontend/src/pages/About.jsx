import React from 'react';
import { ShieldCheck, Award, Users, Zap, Sparkles, Compass, ArrowUpRight, Flame, Trophy, Globe2 } from 'lucide-react';
import './About.css';

export default function About() {
  return (
    <div className="curator-about-wrapper">
      
      {/* Cinematic Showcase Hero */}
      <div className="curator-hero">
        <div className="hero-radial-glow"></div>
        <div className="container">
          <div className="curator-badge">
            <Sparkles size={15} color="#0891b2" />
            <span>The Pinnacle of Automotive Curatorship</span>
          </div>
          <h1 className="curator-hero-title">
            Where Speed Becomes <br />
            <span className="gold-gradient-text">Immortal Artistry</span>.
          </h1>
          <p className="curator-hero-subtitle">
            DriveMart is an exclusive private sanctuary. We acquire, authenticate, and deliver the world's most ferocious hypercars and bespoke luxury machines to visionary collectors.
          </p>
        </div>
      </div>

      {/* Interactive Floating Stats Banner */}
      <div className="curator-stats-container">
        <div className="container">
          <div className="curator-stats-grid">
            <div className="curator-stat-card">
              <span className="stat-value">₹500Cr+</span>
              <span className="stat-title">Private Fleet Value</span>
              <p className="stat-desc">Exclusive allocation access</p>
            </div>
            <div className="curator-stat-card">
              <span className="stat-value">250+</span>
              <span className="stat-title">Bespoke Handover</span>
              <p className="stat-desc">White-glove doorstep transit</p>
            </div>
            <div className="curator-stat-card">
              <span className="stat-value">100%</span>
              <span className="stat-title">Forensic Audit</span>
              <p className="stat-desc">200-point structural inspection</p>
            </div>
          </div>
        </div>
      </div>

      {/* The Curator's Manifesto (Asymmetric Split) */}
      <div className="manifesto-section">
        <div className="container">
          <div className="manifesto-grid">
            <div className="manifesto-image-side">
              <div className="manifesto-badge-floating">
                <Flame size={20} color="#e11d48" />
                <span>Unrestricted Velocity</span>
              </div>
              <div className="manifesto-card-visual">
                <h3>The Sanctuary Protocol</h3>
                <p>Every single machine entering our portfolio must satisfy rigorous criteria regarding aerodynamic downforce, unblemished provenance, and collector demand.</p>
                <div className="visual-tag-row">
                  <span>V12 Engines</span>
                  <span>Carbon Monocoque</span>
                  <span>Active Aero</span>
                </div>
              </div>
            </div>

            <div className="manifesto-content-side">
              <span className="sub-category-tag">Our Manifesto</span>
              <h2>Curating Masterpieces For The World's Most Discerning Elite.</h2>
              <p className="manifesto-lead">
                We believe that acquiring a multi-crore supercar is an emotional milestone. Our curators handle every nuance with absolute discretion and precision.
              </p>

              <div className="manifesto-points">
                <div className="point-row">
                  <div className="point-icon"><Globe2 size={18} color="#0891b2" /></div>
                  <div>
                    <h4>Global Acquisition Ateliers</h4>
                    <p>Direct sourcing channels across restricted European allocations and private collectors in Dubai.</p>
                  </div>
                </div>

                <div className="point-row">
                  <div className="point-icon"><ShieldCheck size={18} color="#10b981" /></div>
                  <div>
                    <h4>Absolute Confidentiality</h4>
                    <p>Encrypted transactions, NDA-bound private viewings, and fully enclosed transport fleets.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Architectural Pillars Section */}
      <div className="curator-pillars-section">
        <div className="container">
          <div className="section-head-center">
            <span className="sub-category-tag">Uncompromising Standards</span>
            <h2 className="section-main-title">The Three Pillars of Excellence</h2>
            <p className="section-sub-desc">Built to exceed the exacting expectations of global supercar collectors.</p>
          </div>

          <div className="curator-pillars-grid">
            <div className="curator-pillar-card">
              <div className="card-top-header">
                <div className="pillar-icon-box"><Trophy size={22} color="#0891b2" /></div>
                <span className="card-num">01</span>
              </div>
              <h3>Pristine Pedigree</h3>
              <p>Unblemished service histories, verified factory titles, and zero-compromise mechanical integrity.</p>
              <div className="card-link-row">
                <span>Verified Origins</span>
                <ArrowUpRight size={16} />
              </div>
            </div>

            <div className="curator-pillar-card">
              <div className="card-top-header">
                <div className="pillar-icon-box"><Zap size={22} color="#e11d48" /></div>
                <span className="card-num">02</span>
              </div>
              <h3>Bespoke Customization</h3>
              <p>Custom interior leather tailoring, satin carbon wraps, and personalized ECU mapping prior to delivery.</p>
              <div className="card-link-row">
                <span>Tailored Specs</span>
                <ArrowUpRight size={16} />
              </div>
            </div>

            <div className="curator-pillar-card">
              <div className="card-top-header">
                <div className="pillar-icon-box"><Users size={22} color="#10b981" /></div>
                <span className="card-num">03</span>
              </div>
              <h3>Private Concierge</h3>
              <p>24/7 dedicated client advisory board managing customs documentation, insurance, and maintenance.</p>
              <div className="card-link-row">
                <span>VIP Support</span>
                <ArrowUpRight size={16} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Executive Leadership Section */}
      <div className="leadership-section">
        <div className="container">
          <div className="section-head-center">
            <span className="sub-category-tag">Visionary Minds</span>
            <h2 className="section-main-title">The Executive Board</h2>
            <p className="section-sub-desc">Meet the curators and automotive experts driving DriveMart's global standards.</p>
          </div>

          <div className="leadership-grid">
            <div className="leadership-card">
              <div className="leader-image-box">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80" alt="Hareshbhai Ghoghari" />
              </div>
              <div className="leader-info">
                <h3>Mohit Ghoghari</h3>
                <p className="leader-role">Founder & Managing Director</p>
                <p className="leader-desc">With over 25 years of expertise in luxury asset management and global automobile acquisition.</p>
              </div>
            </div>

            <div className="leadership-card">
              <div className="leader-image-box">
                <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80" alt="Mohit Ghoghari" />
              </div>
              <div className="leader-info">
                <h3>Pratik Prajapati</h3>
                <p className="leader-role">Chief Technology & Operations Officer</p>
                <p className="leader-desc">Spearheading digital showroom experiences, inventory tracking, and client portal integrations.</p>
              </div>
            </div>

            <div className="leadership-card">
              <div className="leader-image-box">
                <img src="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=500&q=80" alt="Vikramsinh Jadeja" />
              </div>
              <div className="leader-info">
                <h3>Fenil Kaklotar</h3>
                <p className="leader-role">Head of Global Acquisitions</p>
                <p className="leader-desc">Managing exclusive allocations and private collector networks across Europe and Dubai.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Showroom Locations Section */}
      <div className="locations-section">
        <div className="container">
          <div className="section-head-center">
            <span className="sub-category-tag">Atelier Presence</span>
            <h2 className="section-main-title">Global Showrooms & Flagships</h2>
            <p className="section-sub-desc">Experience our handpicked inventory in person at our private high-security galleries.</p>
          </div>

          <div className="locations-grid">
            <div className="location-card">
              <span className="city-badge">Flagship Hub</span>
              <h3>Surat, Gujarat</h3>
              <p className="location-address">DriveMart Luxury Tower, VIP Road, Vesu, Surat - 395007</p>
              <span className="location-timing">Mon - Sat: 10:00 AM - 8:00 PM</span>
            </div>

            <div className="location-card">
              <span className="city-badge">Regional Gallery</span>
              <h3>Ahmedabad, Gujarat</h3>
              <p className="location-address">Supercar Atrium, SG Highway, Bodakdev, Ahmedabad - 380054</p>
              <span className="location-timing">Mon - Sat: 10:30 AM - 7:30 PM</span>
            </div>

            <div className="location-card">
              <span className="city-badge">International Atelier</span>
              <h3>Dubai, UAE</h3>
              <p className="location-address">The Platinum Galleria, Sheikh Zayed Road, Dubai - UAE</p>
              <span className="location-timing">By Private Appointment Only</span>
            </div>
          </div>
        </div>
      </div>
      {/* VIP Consultation Booking Banner */}
      <div className="about-cta-section">
        <div className="container">
          <div className="about-cta-box">
            <div className="about-cta-content">
              <span className="sub-category-tag">Bespoke Experience</span>
              <h2>Ready to Acquire Your Dream Hypercar?</h2>
              <p>Schedule a private, NDA-bound consultation with our senior curators at our Surat flagship or request a secure home presentation.</p>
            </div>
            <div className="about-cta-action">
              <a href="tel:+919876543210" className="about-cta-btn">
                Book Private Viewing
              </a>
            </div>
          </div>
        </div>
      </div>
      {/* Client Testimonials Section */}
      <div className="testimonials-section">
        <div className="container">
          <div className="section-head-center">
            <span className="sub-category-tag">Collector Experiences</span>
            <h2 className="section-main-title">Trusted By Elite Owners</h2>
            <p className="section-sub-desc">Hear what esteemed collectors and supercar enthusiasts say about their acquisition journey with DriveMart.</p>
          </div>

          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="quote-icon">“</div>
              <p className="testimonial-text">
                "Acquiring my Porsche 911 Turbo S through DriveMart was an absolute breeze. The white-glove doorstep delivery in Surat and complete transparency on documentation was phenomenal."
              </p>
              <div className="client-info">
                <h4>Devang Patel</h4>
                <span>Supercar Collector, Surat</span>
              </div>
            </div>

            <div className="testimonial-card">
              <div className="quote-icon">“</div>
              <p className="testimonial-text">
                "The level of discretion and professional curation they maintain is unmatched. Their team handled everything right from customs clearance to enclosed transit flawlessly."
              </p>
              <div className="client-info">
                <h4>Sameer Shah</h4>
                <span>Industrialist, Ahmedabad</span>
              </div>
            </div>

            <div className="testimonial-card">
              <div className="quote-icon">“</div>
              <p className="testimonial-text">
                "A truly international standard showroom experience right here in India. Their 200-point inspection gave me 100% peace of mind for my hypercar purchase."
              </p>
              <div className="client-info">
                <h4>Rohan Mehta</h4>
                <span>Automotive Enthusiast, Mumbai</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Global Accreditations & Partner Brands */}
      <div className="partners-strip-section">
        <div className="container">
          <p className="partners-strip-title">Recognized & Accredited By Leading Global Institutions</p>
          <div className="partners-logo-grid">
            <div className="partner-logo-item">FIA Certified</div>
            <div className="partner-logo-item">Supercar Collectors Club</div>
            <div className="partner-logo-item">Global Luxury Auto Council</div>
            <div className="partner-logo-item">TUV Nord Inspection</div>
          </div>
        </div>
      </div>
      {/* VIP Newsletter Subscription Section */}
      <div className="newsletter-section">
        <div className="container">
          <div className="newsletter-card">
            <div className="newsletter-content">
              <span className="sub-category-tag">Stay Informed</span>
              <h2>Join The Elite Dispatch</h2>
              <p>Receive confidential inventory updates, private track event invitations, and limited allocation alerts directly to your inbox.</p>
            </div>
            <div className="newsletter-form">
              <input type="email" placeholder="Enter your email address..." className="newsletter-input" />
              <button type="button" className="newsletter-btn">Subscribe</button>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}