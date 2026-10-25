import React from 'react';
import { ArrowRight } from 'lucide-react';
import './home.css';

export default function BuyCar({ carFleet }) {
  return (
    <section className="featured-cars-section" style={{ paddingTop: '60px', minHeight: '90vh' }}>
      <div className="container">
        <div className="section-header">
          <span className="section-badge">Inventory</span>
          <h2 className="section-title">Choose Your Dream Ride</h2>
          <p className="section-desc">Explore our complete luxury inventory available for immediate purchase and delivery.</p>
        </div>

        <div className="cars-grid">
          {carFleet.map((car) => (
            <div key={car.id} className="car-card">
              <div className="car-card-img-wrapper">
                <img src={car.image} alt={car.name} className="car-card-img" />
                <span className="car-category">{car.category}</span>
              </div>

              <div className="car-card-content">
                <div className="car-info">
                  <h3 className="car-name">{car.name}</h3>
                  <p className="car-specs">{car.specs}</p>
                </div>

                <div className="car-footer">
                  <div>
                    <span className="price-label">Starting from</span>
                    <p className="car-price">{car.price}</p>
                  </div>
                  <button className="book-btn" onClick={() => alert('Proceeding to checkout for ' + car.name)}>
                    Buy Now <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}