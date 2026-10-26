
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search,
  ArrowRight,
  Zap,
  Gauge,
  Heart,
  CheckCircle,
  X,
  Shield,
  Fuel,
  ShieldCheck,
  Sparkles,
  Eye
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './BuyCar.css';

const API_URL = `${import.meta.env.VITE_API_URL}/api/cars`;
const BOOKING_API_URL = `${import.meta.env.VITE_API_URL}/api/bookings`;

// Price boundaries in Lakhs.
const MIN_PRICE_LAKHS = 50;
const MAX_PRICE_LAKHS = 50000;

// Convert a car price into Lakhs.
const parsePriceToLakhs = (car) => {
  if (
    typeof car?.priceLakhs === 'number' &&
    Number.isFinite(car.priceLakhs)
  ) {
    return car.priceLakhs;
  }

  const rawPrice = car?.price ?? car?.priceLakhs ?? 0;

  if (typeof rawPrice === 'number') {
    if (!Number.isFinite(rawPrice)) return 0;

    return rawPrice >= 50000 ? rawPrice / 100000 : rawPrice;
  }

  const price = String(rawPrice).trim().toLowerCase();

  if (!price) return 0;

  const match = price.replace(/,/g, '').match(/\d+(\.\d+)?/);

  if (!match) return 0;

  const amount = Number(match[0]);

  if (!Number.isFinite(amount)) return 0;

  if (/\b(cr|crore|crores)\b/.test(price)) {
    return amount * 100;
  }

  if (/\b(lakh|lakhs|lac|lacs)\b/.test(price)) {
    return amount;
  }

  if (/\b(rupees|rupee|rs\.?|inr|₹)\b/.test(price)) {
    return amount / 100000;
  }

  return amount;
};

// Format a price in Lakhs for display.
const formatCarPrice = (price) => {
  if (typeof price === 'number') {
    if (price >= 50000) {
      return `₹${(price / 100000).toLocaleString('en-IN')} Lakhs`;
    }

    return `₹${price.toLocaleString('en-IN')} Lakhs`;
  }

  const value = String(price ?? '').trim();

  return value || 'Price on Request';
};

// Normalize a car received from MongoDB.
const normalizeDatabaseCar = (dbCar) => {
  const price = dbCar.price ?? dbCar.priceLakhs ?? 0;

  const id = dbCar.carId ?? dbCar._id ?? dbCar.id;

  return {
    id: id != null ? String(id) : '',
    name: String(dbCar.name ?? '').trim(),
    price,
    image: dbCar.image || '',
    category: dbCar.category || 'Luxury SUV',
    topSpeed: dbCar.topSpeed || '250 km/h',
    fuel: dbCar.fuel || 'Petrol',
    seating: dbCar.seating || '5 Seater',
    specs: dbCar.specs || 'Luxury Spec • Premium Audio',
    transmission: dbCar.transmission || 'Automatic',

    // CHANGED: Treat both "Sold" and "Sold Out" as sold.
    status:
      dbCar.status === 'Sold' || dbCar.status === 'Sold Out'
        ? 'Sold Out'
        : 'Available',

    purchasedBy: dbCar.purchasedBy || null,
    purchasedAt: dbCar.purchasedAt || null,
    priceLakhs: parsePriceToLakhs({ price })
  };
};

export default function BuyCar() {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTransmission, setSelectedTransmission] = useState('All');
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_LAKHS);
  const [sortBy, setSortBy] = useState('featured');
  const [favorites, setFavorites] = useState([]);
  const [activeModalCar, setActiveModalCar] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [allCars, setAllCars] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);
  const [inventoryError, setInventoryError] = useState('');

  const [bookingName, setBookingName] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingDateTime, setBookingDateTime] = useState('');
  const dateTimeInputRef = useRef(null);

  // Load cars from MongoDB.
  const loadCarsFromDatabase = useCallback(async () => {
    try {
      const response = await fetch(API_URL, {
        cache: 'no-store'
      });

      if (!response.ok) {
        throw new Error(
          `Could not fetch cars. Server responded with ${response.status}.`
        );
      }

      const databaseCars = await response.json();

      if (!Array.isArray(databaseCars)) {
        throw new Error(
          'Invalid car data received from the server. Expected an array.'
        );
      }

      const normalizedCars = databaseCars
        .filter((car) => car && typeof car === 'object')
        .map(normalizeDatabaseCar)
        .filter((car) => car.id && car.name);

      // Remove duplicate IDs returned by the API.
      const uniqueCarsById = Array.from(
        new Map(normalizedCars.map((car) => [car.id, car])).values()
      );

      setAllCars(uniqueCarsById);
      setInventoryError('');
    } catch (error) {
      console.error('Error loading inventory:', error);

      setInventoryError(
        'Unable to load cars. Please check that the backend server and MongoDB are running.'
      );
    } finally {
      setInventoryLoading(false);
    }
  }, []);

  // Initial inventory and wishlist loading.
  useEffect(() => {
    loadCarsFromDatabase();

    try {
      const savedFavorites = JSON.parse(
        localStorage.getItem('userWishlistCars') || '[]'
      );

      if (Array.isArray(savedFavorites)) {
        setFavorites(
          savedFavorites
            .filter((car) => car && car.id != null)
            .map((car) => String(car.id))
        );
      }
    } catch {
      setFavorites([]);
    }
  }, [loadCarsFromDatabase]);

  // Refresh inventory when returning to this page.
  useEffect(() => {
    const handlePageFocus = () => {
      loadCarsFromDatabase();
    };

    window.addEventListener('focus', handlePageFocus);

    const refreshInterval = window.setInterval(() => {
      loadCarsFromDatabase();
    }, 15000);

    return () => {
      window.removeEventListener('focus', handlePageFocus);
      window.clearInterval(refreshInterval);
    };
  }, [loadCarsFromDatabase]);

  // Add or remove a car from the wishlist.
  const toggleFavorite = (carId) => {
    const id = String(carId);

    const updatedFavorites = favorites.includes(id)
      ? favorites.filter((favoriteId) => favoriteId !== id)
      : [...favorites, id];

    setFavorites(updatedFavorites);

    const likedCarsList = allCars.filter((car) =>
      updatedFavorites.includes(String(car.id))
    );

    localStorage.setItem(
      'userWishlistCars',
      JSON.stringify(likedCarsList)
    );
  };

  // Search and filter cars.
  const filteredCars = allCars.filter((car) => {
    const name = String(car.name || '').toLowerCase();
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch = name.includes(search);

    const matchesCategory =
      selectedCategory === 'All' ||
      car.category === selectedCategory;

    const matchesTransmission =
      selectedTransmission === 'All' ||
      (car.transmission || 'Automatic') === selectedTransmission;

    const priceLakhs = parsePriceToLakhs(car);

    const matchesMinimumPrice = priceLakhs > MIN_PRICE_LAKHS;
    const matchesMaximumPrice = priceLakhs < MAX_PRICE_LAKHS;
    const matchesSelectedBudget = priceLakhs <= maxPrice;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesTransmission &&
      matchesMinimumPrice &&
      matchesMaximumPrice &&
      matchesSelectedBudget
    );
  });

  const sortedCars = [...filteredCars];

  if (sortBy === 'low-high') {
    sortedCars.sort(
      (a, b) => parsePriceToLakhs(a) - parsePriceToLakhs(b)
    );
  } else if (sortBy === 'high-low') {
    sortedCars.sort(
      (a, b) => parsePriceToLakhs(b) - parsePriceToLakhs(a)
    );
  }

  const formatBudget = (lakhs) => {
    if (lakhs >= 50000) return '₹500 Crore';

    if (lakhs >= 100) {
      return `₹${Number((lakhs / 100).toFixed(2))} Cr`;
    }

    return `₹${lakhs} Lakhs`;
  };

  // Save test-drive booking through the backend.
  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (bookingLoading || !activeModalCar) return;

    if (activeModalCar.status === 'Sold Out') {
      alert(
        'This car has already been sold. Test-drive booking is unavailable.'
      );

      closeBookingModal();
      await loadCarsFromDatabase();
      return;
    }

    if (
      !bookingName.trim() ||
      !bookingPhone.trim() ||
      !bookingDateTime
    ) {
      alert('Please fill all booking details.');
      return;
    }

    const selectedDate = new Date(bookingDateTime);

    if (
      Number.isNaN(selectedDate.getTime()) ||
      selectedDate.getTime() <= Date.now()
    ) {
      alert('Please select a future date and time.');
      return;
    }

    setBookingLoading(true);

    try {
      const response = await fetch(BOOKING_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          carId: String(activeModalCar.id),
          carName: activeModalCar.name,
          name: bookingName.trim(),
          phone: bookingPhone.trim(),
          dateTime: bookingDateTime
        })
      });

      const result = await response.json();

      if (!response.ok) {
        alert(
          result.message ||
            'Booking failed. Please select another date and time.'
        );
        return;
      }

      const testDriveData = {
        id: result.booking?._id || Date.now().toString(),
        carName: activeModalCar.name,
        carId: String(activeModalCar.id),
        price: activeModalCar.price,
        date: bookingDateTime,
        dateTime: bookingDateTime,
        name: bookingName.trim(),
        phone: bookingPhone.trim(),
        status: 'Confirmed'
      };

      let existingBookings = [];

      try {
        const savedBookings = JSON.parse(
          localStorage.getItem('allBookingsList') || '[]'
        );

        existingBookings = Array.isArray(savedBookings)
          ? savedBookings
          : [];
      } catch {
        existingBookings = [];
      }

      localStorage.setItem(
        'allBookingsList',
        JSON.stringify([testDriveData, ...existingBookings])
      );

      localStorage.setItem(
        'testDriveData',
        JSON.stringify(testDriveData)
      );

      setBookingSuccess(true);
    } catch (error) {
      console.error('Booking error:', error);

      alert(
        'Server connection failed. Please check that your backend is running on port 5000.'
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const closeBookingModal = () => {
    setActiveModalCar(null);
    setBookingSuccess(false);
    setBookingLoading(false);
    setBookingName('');
    setBookingPhone('');
    setBookingDateTime('');
  };

  return (
    <div className="buy-car-page-wrapper">
      {/* HERO BANNER */}
      <div className="buy-car-hero">
        <div className="hero-glow-effect"></div>

        <div className="container">
          <span className="section-badge">
            Elite Inventory Showcase
          </span>

          <h1 className="hero-main-title">
            Discover Your{' '}
            <span className="text-cyan">Next Masterpiece</span>
          </h1>

          <p className="hero-sub-text">
            Explore premium cars and luxury SUVs published by DriveMart.
          </p>

          {/* SEARCH AND FILTERS */}
          <div className="advanced-filter-box">
            <div className="search-input-wrap">
              <Search size={20} color="#06b6d4" />

              <input
                type="text"
                placeholder="Search luxury car brand or model..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="filter-dropdown-group">
              <select
                value={selectedTransmission}
                onChange={(e) =>
                  setSelectedTransmission(e.target.value)
                }
                className="custom-select"
              >
                <option value="All">All Transmissions</option>
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="custom-select"
              >
                <option value="featured">Sort: Featured</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* CATEGORY FILTERS */}
          <div className="category-chips-row">
            {[
              'All',
              'Electric / Hybrid',
              'Luxury SUV',
              'Off-Road SUV',
              'Supercar'
            ].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`luxury-chip ${
                  selectedCategory === cat ? 'active' : ''
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* PRICE FILTER */}
          <div className="price-range-container">
            <span>
              Max Budget: <b>{formatBudget(maxPrice)}</b>
            </span>

            <input
              type="range"
              min="50"
              max="50000"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="budget-slider"
              aria-label="Maximum car budget"
            />

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '12px',
                marginTop: '5px'
              }}
            >
              <span>₹50 Lakhs</span>
              <span>₹500 Crore</span>
            </div>
          </div>
        </div>
      </div>

      {/* CAR INVENTORY */}
      <div className="inventory-section">
        <div className="container">
          <div className="inventory-results-info">
            <h2>
              Curated Fleet{' '}
              <span>({sortedCars.length} Luxury Models)</span>
            </h2>
          </div>

          {inventoryLoading && allCars.length === 0 && (
            <p>Loading cars from DriveMart...</p>
          )}

          {inventoryError && (
            <div className="no-cars-found">
              <h3>Unable to load inventory.</h3>
              <p>{inventoryError}</p>

              <button
                type="button"
                onClick={loadCarsFromDatabase}
                style={{
                  marginTop: '12px',
                  padding: '10px 18px',
                  border: 'none',
                  borderRadius: '8px',
                  background: '#06b6d4',
                  color: '#fff',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Try Again
              </button>
            </div>
          )}

          {!inventoryError && (
            <div className="luxury-cars-grid">
              {sortedCars.length > 0 ? (
                sortedCars.map((car) => {
                  const isFav = favorites.includes(String(car.id));
                  const isSoldOut = car.status === 'Sold Out';

                  return (
                    <div key={car.id} className="luxury-car-card">
                      <div
                        className="card-image-box"
                        style={{ position: 'relative' }}
                      >
                        <img src={car.image} alt={car.name} />

                        <span className="car-tag-badge">
                          {car.category || 'Luxury SUV'}
                        </span>

                        {isSoldOut && (
                          <span
                            style={{
                              position: 'absolute',
                              top: '12px',
                              left: '12px',
                              zIndex: 3,
                              background: '#dc2626',
                              color: '#fff',
                              padding: '8px 12px',
                              borderRadius: '6px',
                              fontWeight: '800',
                              fontSize: '12px',
                              letterSpacing: '0.5px'
                            }}
                          >
                            SOLD OUT
                          </span>
                        )}

                        <button
                          onClick={() => toggleFavorite(car.id)}
                          className={`wishlist-btn ${
                            isFav ? 'active' : ''
                          }`}
                          aria-label={
                            isFav
                              ? 'Remove from wishlist'
                              : 'Add to wishlist'
                          }
                        >
                          <Heart
                            size={16}
                            fill={isFav ? '#e11d48' : 'none'}
                            color={isFav ? '#e11d48' : '#64748b'}
                          />
                        </button>
                      </div>

                      <div className="card-details-box">
                        <div className="car-title-price">
                          <div>
                            <h3>{car.name}</h3>

                            <p className="car-specs-text">
                              {car.specs ||
                                'Luxury Spec • Premium Audio'}
                            </p>
                          </div>
                        </div>

                        {/* CAR SPECIFICATIONS */}
                        <div className="car-meta-grid">
                          <div className="meta-item">
                            <Gauge size={14} color="#06b6d4" />
                            <span>{car.topSpeed || '250 km/h'}</span>
                          </div>

                          <div className="meta-item">
                            <Fuel size={14} color="#e11d48" />
                            <span>{car.fuel || 'Petrol'}</span>
                          </div>

                          <div className="meta-item">
                            <Shield size={14} color="#10b981" />
                            <span>{car.seating || '5 Seater'}</span>
                          </div>
                        </div>

                        {/* PRICE AND ACTIONS */}
                        <div
                          className="card-action-footer"
                          style={{
                            flexDirection: 'column',
                            alignItems: 'stretch',
                            gap: '12px'
                          }}
                        >
                          <div>
                            <span className="lbl-price">
                              Ex-Showroom Price
                            </span>

                            <p className="val-price">
                              {formatCarPrice(car.price)}
                            </p>
                          </div>

                          <button
                            onClick={() =>
                              navigate(`/car-details/${car.id}`)
                            }
                            style={{
                              width: '100%',
                              padding: '10px 14px',
                              borderRadius: '8px',
                              border: '1.5px solid #06b6d4',
                              background: 'transparent',
                              color: '#06b6d4',
                              fontWeight: '700',
                              fontSize: '0.9rem',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '8px',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <Eye size={16} /> View Details
                          </button>

                          <button
                            onClick={() => {
                              if (isSoldOut) {
                                alert('This car has already been sold.');
                                return;
                              }

                              setBookingSuccess(false);
                              setActiveModalCar(car);
                            }}
                            disabled={isSoldOut}
                            className="book-drive-btn"
                            style={{
                              width: '100%',
                              justifyContent: 'center',
                              opacity: isSoldOut ? 0.5 : 1,
                              cursor: isSoldOut
                                ? 'not-allowed'
                                : 'pointer'
                            }}
                          >
                            {isSoldOut
                              ? 'Test Drive Unavailable'
                              : 'Book Test Drive'}

                            {!isSoldOut && <ArrowRight size={15} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                !inventoryLoading &&
                !inventoryError && (
                  <div className="no-cars-found">
                    <h3>No published cars available.</h3>

                    <p>
                      There are no cars matching your filters. Please check
                      your budget or publish a car from Admin Panel → Manage
                      Inventory.
                    </p>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {/* TEST DRIVE BOOKING MODAL */}
      {activeModalCar && (
        <div className="modal-overlay">
          <div className="modal-content-box">
            <button
              className="modal-close-btn"
              onClick={closeBookingModal}
              aria-label="Close booking form"
              disabled={bookingLoading}
            >
              <X size={20} />
            </button>

            {bookingSuccess ? (
              <div className="success-message-box">
                <CheckCircle size={48} color="#10b981" />

                <h3>VIP Test Drive Booked!</h3>

                <p>
                  Our team will contact you about{' '}
                  <b>{activeModalCar.name}</b>.
                </p>

                <button
                  type="button"
                  className="submit-booking-btn"
                  onClick={closeBookingModal}
                  style={{ marginTop: '16px' }}
                >
                  Done
                </button>
              </div>
            ) : (
              <div>
                <span className="modal-badge">
                  VIP Concierge Service
                </span>

                <h2>
                  Book Test Drive: {activeModalCar.name}
                </h2>

                <p className="modal-sub">
                  Experience your selected car at your preferred time.
                </p>

                <form
                  onSubmit={handleBookingSubmit}
                  className="booking-form"
                >
                  <div className="form-group">
                    <label>Full Name</label>

                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={bookingName}
                      onChange={(e) => setBookingName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number</label>

                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={bookingPhone}
                      onChange={(e) => setBookingPhone(e.target.value)}
                      pattern="[0-9+\-\s]{10,15}"
                      title="Enter a valid phone number"
                      required
                    />
                  </div>

                  <div className="form-group">
  <label>Preferred Date & Time</label>

  <input
    ref={dateTimeInputRef}
    type="datetime-local"
    value={bookingDateTime}
    min={new Date(
      Date.now() - new Date().getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 16)}
    onClick={(e) => {
      if (typeof e.currentTarget.showPicker === "function") {
        try {
          e.currentTarget.showPicker();
        } catch (error) {
          console.log("Date and time picker is unavailable.");
        }
      }
    }}
    onChange={(e) => setBookingDateTime(e.target.value)}
    required
    style={{
      width: "100%",
      padding: "12px",
      border: "1px solid #cbd5e1",
      borderRadius: "8px",
      fontSize: "15px",
      cursor: "pointer",
      backgroundColor: "#ffffff"
    }}
  />
</div>

                  <button
                    type="submit"
                    className="submit-booking-btn"
                    disabled={bookingLoading}
                  >
                    {bookingLoading
                      ? 'Booking...'
                      : `Confirm VIP Booking (${formatCarPrice(
                          activeModalCar.price
                        )})`}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* WHY CHOOSE DRIVEMART */}
      <section className="why-choose-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">
              The DriveMart Promise
            </span>

            <h2 className="section-title">
              Why Elite Buyers Choose Us
            </h2>

            <p className="section-desc">
              We aim to provide transparency, quality, and professional service.
            </p>
          </div>

          <div className="why-grid">
            <div className="why-card">
              <div className="why-icon-box">
                <ShieldCheck size={28} color="#06b6d4" />
              </div>

              <h3>Quality Inspection</h3>

              <p>
                Every listed vehicle should be checked for mechanical
                condition and overall quality.
              </p>
            </div>

            <div className="why-card">
              <div className="why-icon-box">
                <Zap size={28} color="#e11d48" />
              </div>

              <h3>Test Drive Service</h3>

              <p>
                Schedule a test drive at a convenient time.
              </p>
            </div>

            <div className="why-card">
              <div className="why-icon-box">
                <Sparkles size={28} color="#10b981" />
              </div>

              <h3>Personal Assistance</h3>

              <p>
                Our team can help you with vehicle details and purchase queries.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-badge">
              Client Experiences
            </span>

            <h2 className="section-title">
              Trusted by Car Enthusiasts
            </h2>

            <p className="section-desc">
              Explore customer experiences with DriveMart.
            </p>
          </div>

          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="client-info">
                <div>
                  <h4>Rajveersinh Jadeja</h4>
                  <p className="client-role">
                    Car Collector, Ahmedabad
                  </p>
                </div>
              </div>

              <p className="testimonial-text">
                "Purchasing my car through DriveMart was an easy
                experience. The team helped with the process and details."
              </p>

              <div className="stars">★★★★★</div>
            </div>

            <div className="testimonial-card">
              <div className="client-info">
                <div>
                  <h4>Dr. Mehul Patel</h4>
                  <p className="client-role">Surat</p>
                </div>
              </div>

              <p className="testimonial-text">
                "The transparent process and helpful service made
                my experience comfortable."
              </p>

              <div className="stars">★★★★★</div>
            </div>
          </div>
        </div>
      </section>

      {/* VIP CONSULTATION CTA */}
      <section className="vip-cta-section">
        <div className="container">
          <div className="vip-cta-box">
            <div className="vip-cta-content">
              <span className="section-badge">
                Personal Assistance
              </span>

              <h2>Looking for a Specific Car?</h2>

              <p>
                Contact our team if you cannot find the vehicle you
                are looking for in our published inventory.
              </p>
            </div>

            <div className="vip-cta-action">
              <a href="tel:+919876543210" className="vip-call-btn">
                Contact DriveMart
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
