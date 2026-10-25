
import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowRight,
  Phone,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './Home.css';

const API_URL = `${import.meta.env.VITE_API_URL}/api/cars`;

const MIN_PRICE_LAKHS = 50;
const MAX_PRICE_LAKHS = 50000;

// Fixed Hero Section cars
const HERO_CARS = [
  {
    id: 'hero-thar',
    name: 'Mahindra Thar',
    category: 'SUV',
    specs: '4x4 • Premium SUV',
    price: 'Price on request',
    image: '/cars/thar.png'
  },
  {
    id: 'hero-rangerover',
    name: 'Range Rover',
    category: 'Luxury SUV',
    specs: 'Luxury • Premium SUV',
    price: 'Price on request',
    image: '/cars/rangerover.png'
  },
  {
    id: 'hero-bmw',
    name: 'BMW i8',
    category: 'Sports Car',
    specs: 'Hybrid • Sports Car',
    price: 'Price on request',
    image: '/cars/bmw.png'
  }
];

const isCarSoldOut = (car) => {
  const status = String(car?.status || '').trim().toLowerCase();

  return status === 'sold out' || status === 'sold';
};

const getCarPriceInLakhs = (price) => {
  if (typeof price === 'number') {
    if (!Number.isFinite(price)) return null;

    return price >= 50000 ? price / 100000 : price;
  }

  const value = String(price ?? '')
    .replace(/,/g, '')
    .replace(/₹/g, '')
    .trim()
    .toLowerCase();

  if (!value) return null;

  const match = value.match(/\d+(\.\d+)?/);

  if (!match) return null;

  const number = Number(match[0]);

  if (!Number.isFinite(number)) return null;

  if (/\b(cr|crore|crores)\b/.test(value)) {
    return number * 100;
  }

  if (/\b(lakh|lakhs|lac|lacs)\b/.test(value)) {
    return number;
  }

  if (/\b(rupees|rupee|rs\.?|inr)\b/.test(value)) {
    return number / 100000;
  }

  return number;
};

const formatCarPrice = (price) => {
  if (
    price === undefined ||
    price === null ||
    price === '' ||
    price === 'Price on request'
  ) {
    return 'Price on request';
  }

  if (typeof price === 'string' && price.includes('₹')) {
    return price;
  }

  const lakhs = getCarPriceInLakhs(price);

  if (lakhs === null) {
    return String(price);
  }

  if (lakhs >= 100) {
    return `₹${(lakhs / 100).toLocaleString('en-IN', {
      maximumFractionDigits: 2
    })} Cr`;
  }

  return `₹${lakhs.toLocaleString('en-IN', {
    maximumFractionDigits: 2
  })} Lakh`;
};

const getCarImage = (car) =>
  car.image ||
  car.imageUrl ||
  car.img ||
  car.photo ||
  car.carImage ||
  '/images/car-placeholder.png';

const getCarName = (car) =>
  car.name || car.carName || car.title || 'Luxury Car';

const getCarCategory = (car) =>
  car.category || car.type || car.brand || 'Luxury Car';

const getCarSpecs = (car) => {
  if (car.specs) return car.specs;

  if (car.fuelType && car.transmission) {
    return `${car.fuelType} • ${car.transmission}`;
  }

  if (car.fuelType) return car.fuelType;
  if (car.transmission) return car.transmission;
  if (car.year) return String(car.year);

  if (car.fuel && car.topSpeed) {
    return `${car.fuel} • ${car.topSpeed}`;
  }

  if (car.fuel) return car.fuel;
  if (car.topSpeed) return car.topSpeed;

  return 'Premium Vehicle';
};

const getCarTimestamp = (car, index) => {
  const possibleDate =
    car.createdAt ||
    car.dateAdded ||
    car.timestamp ||
    car.createdDate;

  if (possibleDate) {
    const parsedDate = new Date(possibleDate).getTime();

    if (!Number.isNaN(parsedDate)) {
      return parsedDate;
    }
  }

  const id = String(car.id ?? car._id ?? '');

  if (/^\d{10,}$/.test(id)) {
    return Number(id);
  }

  return index;
};

// Load and normalize cars received from the MongoDB API.
const readPublishedCars = (databaseCars) => {
  if (!Array.isArray(databaseCars)) {
    return [];
  }

  const allCars = [];
  const seenIds = new Set();
  const seenNames = new Set();

  databaseCars.forEach((car, index) => {
    if (!car || typeof car !== 'object') return;

    const name = getCarName(car).trim();
    const normalizedName = name.toLowerCase();
    const id = car.carId ?? car._id ?? car.id ?? null;

    if (!name || name === 'Luxury Car' || id === null) return;

    const rawPrice =
      car.price ?? car.priceLakhs ?? car.carPrice ?? car.amount;

    const price = getCarPriceInLakhs(rawPrice);

    // Keep the existing price filter.
    if (
      price === null ||
      price <= MIN_PRICE_LAKHS ||
      price >= MAX_PRICE_LAKHS
    ) {
      return;
    }

    // Keep sold cars visible so the SOLD OUT badge can be displayed.
    if (
      seenIds.has(String(id)) ||
      seenNames.has(normalizedName)
    ) {
      return;
    }

    seenIds.add(String(id));
    seenNames.add(normalizedName);

    allCars.push({
      ...car,
      id: String(id),
      name,
      category: getCarCategory(car),
      price: rawPrice,
      image: getCarImage(car),
      specs: getCarSpecs(car),
      status: car.status || 'Available',
      _sortTimestamp: getCarTimestamp(car, index),
      _sortIndex: index
    });
  });

  allCars.sort((a, b) => {
    if (b._sortTimestamp !== a._sortTimestamp) {
      return b._sortTimestamp - a._sortTimestamp;
    }

    return b._sortIndex - a._sortIndex;
  });

  return allCars;
};

export default function Home() {
  const [currentCarIndex, setCurrentCarIndex] = useState(0);
  const [isAutoScrolling, setIsAutoScrolling] = useState(true);
  const [publishedCars, setPublishedCars] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const loadCars = async () => {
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
        const cars = readPublishedCars(databaseCars);

        if (isMounted) {
          setPublishedCars(cars);
        }
      } catch (error) {
        console.error('Error loading Home Page inventory:', error);
      }
    };

    loadCars();

    const handlePageFocus = () => {
      loadCars();
    };

    window.addEventListener('focus', handlePageFocus);

    const refreshTimer = window.setInterval(() => {
      loadCars();
    }, 15000);

    return () => {
      isMounted = false;
      window.removeEventListener('focus', handlePageFocus);
      window.clearInterval(refreshTimer);
    };
  }, []);

  // HERO SECTION: Always show these three fixed photos.
  const heroCars = HERO_CARS;
  const activeCar = heroCars[currentCarIndex] || heroCars[0];

  // EXPLORE SECTION: Show only the first three inventory cars.
  const collectionCars = publishedCars.slice(0, 3);

  useEffect(() => {
    if (currentCarIndex >= heroCars.length) {
      setCurrentCarIndex(0);
    }
  }, [currentCarIndex, heroCars.length]);

  // Automatically switch the Hero car every four seconds.
  useEffect(() => {
    if (!isAutoScrolling || heroCars.length <= 1) {
      return undefined;
    }

    const timer = setInterval(() => {
      setCurrentCarIndex((prev) => (prev + 1) % heroCars.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [isAutoScrolling, heroCars.length]);

  const brandLogos = [
    { name: 'BMW', origin: 'Germany', badge: 'M Series' },
    { name: 'Mercedes-Benz', origin: 'Germany', badge: 'AMG Line' },
    { name: 'Range Rover', origin: 'United Kingdom', badge: 'Autobiography' },
    { name: 'Porsche', origin: 'Germany', badge: 'Turbo S' },
    { name: 'Audi', origin: 'Germany', badge: 'RS Performance' },
    { name: 'Lamborghini', origin: 'Italy', badge: 'Squadra Corse' },
    { name: 'Ferrari', origin: 'Italy', badge: 'Scuderia' },
    { name: 'Rolls-Royce', origin: 'United Kingdom', badge: 'Bespoke Luxury' },
    { name: 'Aston Martin', origin: 'United Kingdom', badge: 'V12 Vantage' },
    { name: 'Bugatti', origin: 'France', badge: 'Hyper Sports' }
  ];

  const goToPreviousCar = () => {
    setCurrentCarIndex((prev) =>
      prev === 0 ? heroCars.length - 1 : prev - 1
    );
  };

  const goToNextCar = () => {
    setCurrentCarIndex((prev) => (prev + 1) % heroCars.length);
  };

  return (
    <div className="home-page-wrapper">

      {/* Hero Section */}
      <div className="hero-container">
        <div className="bg-lights">
          <div className="glow-left bg-cyan"></div>
          <div className="glow-right bg-rose"></div>
          <div className="studio-arch"></div>
        </div>

        <main className="hero-main">
          <div className="hero-heading">
            <h1 className="hero-title">
              Find Your Dream <br />
              <span className="text-cyan">Luxury </span>
              <span className="text-rose">Car </span>
              <span>Today</span>
            </h1>
          </div>

          <div className="showroom-stage">
            <div className="pedestal">
              <div className="pedestal-inner"></div>
            </div>

            <button
              onClick={goToPreviousCar}
              className="arrow-btn arrow-left"
              aria-label="Previous car"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="car-image-container">
              <img
                key={activeCar.id}
                src={activeCar.image}
                alt={activeCar.name}
                className="car-image"
                onError={(event) => {
                  event.currentTarget.style.visibility = 'hidden';
                }}
                onLoad={(event) => {
                  event.currentTarget.style.visibility = 'visible';
                }}
              />
            </div>

            <button
              onClick={goToNextCar}
              className="arrow-btn arrow-right"
              aria-label="Next car"
            >
              <ChevronRight size={20} />
            </button>

            <div className="road-track-tag">
              <span>road-track</span>
            </div>

            <div className="callout callout-top-left">
              <h4>{getCarCategory(activeCar).toUpperCase()}</h4>
              <p>{activeCar.name}</p>
            </div>

            <div className="callout callout-bottom-left">
              <h4>VEHICLE DETAILS</h4>
              <p>{getCarSpecs(activeCar)}</p>
            </div>

            <div className="callout callout-top-right">
              <h4>PREMIUM COLLECTION</h4>
              <p>{activeCar.name}</p>
            </div>

            <div className="callout callout-bottom-right">
              <h4>PRICE</h4>
              <p>{formatCarPrice(activeCar.price)}</p>
            </div>
          </div>

          <div className="carousel-controls">
            <button
              onClick={() => setIsAutoScrolling(!isAutoScrolling)}
              className="play-pause-btn"
              aria-label={
                isAutoScrolling ? 'Pause carousel' : 'Play carousel'
              }
            >
              {isAutoScrolling
                ? <Pause size={16} color="#e11d48" />
                : <Play size={16} color="#0891b2" />}
            </button>

            <div className="dots-container">
              {heroCars.map((car, idx) => (
                <button
                  key={car.id}
                  onClick={() => setCurrentCarIndex(idx)}
                  className={`dot ${
                    currentCarIndex === idx ? 'active' : 'inactive'
                  }`}
                  aria-label={`Show ${car.name}`}
                />
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Explore Our Luxury Collection: Only three cars */}
      <section className="featured-cars-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Exclusive Fleet</span>
            <h2 className="section-title">Explore Our Luxury Collection</h2>
            <p className="section-desc">
              Handpicked cars currently available in our showroom.
            </p>
          </div>

          <div className="cars-grid">
            {collectionCars.length > 0 ? (
              collectionCars.map((car) => {
                const soldOut = isCarSoldOut(car);

                return (
                  <div key={car.id} className="car-card">
                    <div
                      className="car-card-img-wrapper"
                      style={{ position: 'relative' }}
                    >
                      <img
                        src={car.image}
                        alt={car.name}
                        className="car-card-img"
                        onError={(event) => {
                          event.currentTarget.style.visibility = 'hidden';
                        }}
                        onLoad={(event) => {
                          event.currentTarget.style.visibility = 'visible';
                        }}
                      />

                      <span className="car-category">{car.category}</span>

                      {soldOut && (
                        <span
                          style={{
                            position: 'absolute',
                            top: '12px',
                            right: '12px',
                            zIndex: 2,
                            backgroundColor: '#dc2626',
                            color: '#ffffff',
                            padding: '8px 12px',
                            borderRadius: '5px',
                            fontSize: '13px',
                            fontWeight: '800',
                            letterSpacing: '1px'
                          }}
                        >
                          SOLD OUT
                        </span>
                      )}
                    </div>

                    <div className="car-card-content">
                      <div className="car-info">
                        <h3 className="car-name">{car.name}</h3>
                        <p className="car-specs">{car.specs}</p>
                      </div>

                      <div className="car-footer">
                        <div>
                          <span className="price-label">
                            {soldOut ? 'Status' : 'Starting from'}
                          </span>

                          <p
                            className="car-price"
                            style={
                              soldOut
                                ? { color: '#dc2626', fontWeight: '800' }
                                : undefined
                            }
                          >
                            {soldOut ? 'SOLD OUT' : formatCarPrice(car.price)}
                          </p>
                        </div>

                        {soldOut ? (
                          <button
                            type="button"
                            className="book-btn"
                            disabled
                            style={{
                              opacity: 0.65,
                              cursor: 'not-allowed',
                              backgroundColor: '#6b7280',
                              borderColor: '#6b7280'
                            }}
                          >
                            Sold Out
                          </button>
                        ) : (
                          <Link to="/car" className="book-btn">
                            Buy Car <ArrowRight size={16} />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-cars-message">
                <h3>No cars listed yet</h3>
                <p>
                  Once the Admin adds cars to the inventory, eligible cars
                  will appear here automatically.
                </p>
                <Link to="/car" className="book-btn">
                  Browse All Cars <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stats, Brands and VIP Section */}
      <section className="experience-lounge-section">
        <div className="container">
          <div className="stats-glass-bar">
            <div className="stat-item">
              <h3 className="stat-number">500+</h3>
              <p className="stat-label">Luxury Rides Delivered</p>
            </div>

            <div className="stat-divider"></div>

            <div className="stat-item">
              <h3 className="stat-number">99.8%</h3>
              <p className="stat-label">Client Satisfaction</p>
            </div>

            <div className="stat-divider"></div>

            <div className="stat-item">
              <h3 className="stat-number">24/7</h3>
              <p className="stat-label">VIP Roadside Support</p>
            </div>
          </div>

          <div className="brands-showcase">
            <div className="section-header">
              <span className="section-badge">Top Brands</span>
              <h2 className="section-title">World's Finest Automobiles</h2>
              <p className="section-desc">
                Select your preferred luxury marque to discover curated models.
              </p>
            </div>

            <div className="brands-grid">
              {brandLogos.map((brand, idx) => (
                <div key={idx} className="brand-card">
                  <div className="brand-badge">{brand.badge}</div>
                  <h3 className="brand-name">{brand.name}</h3>
                  <span className="brand-origin">{brand.origin}</span>
                  <div className="brand-hover-btn">
                    <span>View Collection</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="vip-concierge-card">
            <div className="vip-content">
              <span className="vip-badge">
                <Sparkles size={14} /> DriveMart VIP Experience
              </span>

              <h2>Book a Doorstep Luxury Test Drive</h2>

              <p>
                Experience the performance and interior comfort of your dream
                luxury car right from your residence or office.
              </p>

              <ul className="vip-check-list">
                <li>
                  <CheckCircle2 size={16} color="#06b6d4" />
                  Fully Sanitized &amp; Inspection Checked
                </li>
                <li>
                  <CheckCircle2 size={16} color="#06b6d4" />
                  Personalized Luxury Advisor Support
                </li>
                <li>
                  <CheckCircle2 size={16} color="#06b6d4" />
                  Instant On-spot Trade-in Valuation
                </li>
              </ul>

              <div className="vip-actions">
                <Link to="/car" className="vip-primary-btn">
                  Browse All Cars <ArrowRight size={16} />
                </Link>

                <a href="tel:+919876543210" className="vip-secondary-btn">
                  <Phone size={16} /> Contact Specialist
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Client Stories</span>
            <h2 className="section-title">Trusted by Luxury Connoisseurs</h2>
            <p className="section-desc">
              Hear what our elite patrons have to say about their DriveMart experience.
            </p>
          </div>

          <div className="testimonials-grid">
            <div className="testimonial-card">
              <p className="testimonial-text">
                "Buying my BMW i8 from DriveMart was an absolute breeze. The
                doorstep delivery and documentation support were top-notch!"
              </p>
              <div className="client-info">
                <h4>Rajesh Shah</h4>
                <span>Surat, Gujarat</span>
              </div>
            </div>

            <div className="testimonial-card">
              <p className="testimonial-text">
                "The Range Rover buying experience exceeded my expectations.
                Professional consultants and pristine vehicle condition."
              </p>
              <div className="client-info">
                <h4>Aarav Mehta</h4>
                <span>Ahmedabad, Gujarat</span>
              </div>
            </div>

            <div className="testimonial-card">
              <p className="testimonial-text">
                "Incredible showroom service and transparent pricing. Highly
                recommend DriveMart for anyone looking for supercars."
              </p>
              <div className="client-info">
                <h4>Vikram Patel</h4>
                <span>Mumbai, Maharashtra</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Financing */}
      <section className="financing-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Easy Ownership</span>
            <h2 className="section-title">Tailored Luxury Financing</h2>
            <p className="section-desc">
              Experience flexible payment plans and custom auto loans designed for elite buyers.
            </p>
          </div>

          <div className="financing-grid">
            <div className="finance-card">
              <div className="finance-step">01</div>
              <h3>Low Interest Rates</h3>
              <p>
                Enjoy preferential interest rates starting from 6.5% p.a.
                through our elite banking partnerships.
              </p>
            </div>

            <div className="finance-card">
              <div className="finance-step">02</div>
              <h3>Flexible Tenure</h3>
              <p>
                Choose repayment tenures ranging from 12 months up to 60 months as per your convenience.
              </p>
            </div>

            <div className="finance-card">
              <div className="finance-step">03</div>
              <h3>Zero Documentation Hassle</h3>
              <p>
                Our dedicated financial concierge handles all paperwork, KYC, and RVO transfer seamlessly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-card">
            <span className="section-badge">Stay Updated</span>

            <h2>Join the DriveMart Elite Circle</h2>

            <p>
              Subscribe to receive early access announcements for newly arrived
              hypercars, limited editions, and private showroom events.
            </p>

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '12px',
                flexWrap: 'wrap',
                maxWidth: '500px',
                margin: '0 auto'
              }}
            >
              <input
                type="email"
                placeholder="Enter your email address"
              />

              <button>Subscribe</button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq-accordion-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Helpful Info</span>
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="section-desc">
              Find answers related to our luxury car purchase and booking process.
            </p>
          </div>

          <div className="faq-accordion-list">
            {[
              {
                q: 'How can I book a test drive?',
                a: "You can book a doorstep test drive by visiting our 'Buy Car' section or calling our VIP concierge directly."
              },
              {
                q: 'What documents are required for purchase?',
                a: 'Valid PAN card, Aadhaar card, address proof, and bank statements for financing assistance.'
              },
              {
                q: 'Are all luxury cars certified and inspected?',
                a: 'Yes, every vehicle undergoes a rigorous 200+ point inspection before listing in our showroom fleet.'
              },
              {
                q: 'Do you offer custom luxury financing plans?',
                a: 'We partner with top-tier financial institutions to provide custom low-interest auto loans with flexible tenures.'
              },
              {
                q: 'Can I trade-in my current vehicle?',
                a: 'Yes, we offer instant on-spot valuation and seamless exchange programs for your existing vehicle.'
              }
            ].map((faq, index) => (
              <FAQItem
                key={index}
                question={faq.q}
                answer={faq.a}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function FAQItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className={`faq-accordion-item ${isOpen ? 'active' : ''}`}
      onClick={() => setIsOpen((prev) => !prev)}
    >
      <div className="faq-accordion-question">
        <span>{question}</span>
        <span className="faq-toggle-icon">{isOpen ? '−' : '+'}</span>
      </div>

      {isOpen && (
        <div className="faq-accordion-answer">
          <p>{answer}</p>
        </div>
      )}
    </div>
  );
}
