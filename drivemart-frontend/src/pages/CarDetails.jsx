
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Car,
  Gauge,
  Fuel,
  Users,
  CheckCircle
} from 'lucide-react';

const API_URL = `${import.meta.env.VITE_API_URL}/api/cars`;

const defaultCars = [
  {
    id: 'bmw',
    name: 'BMW i8 Roadster',
    category: 'Electric / Hybrid',
    price: '₹2.50 Cr',
    transmission: 'Automatic',
    topSpeed: '250 km/h',
    fuel: 'Hybrid Plug-in',
    seats: '2 Seater',
    image: '/images/bmw.png',
    desc: 'The ultimate electric hybrid supercar combining German precision engineering with breathtaking open-top performance.'
  },
  {
    id: 'thar',
    name: 'Mahindra Thar 4X4',
    category: 'Off-Road SUV',
    price: '₹18.50 Lakh',
    transmission: 'Manual',
    topSpeed: '155 km/h',
    fuel: 'Diesel Turbo',
    seats: '4 Seater',
    image: '/images/thar1.png',
    desc: 'Built for extreme off-road terrains, featuring high ground clearance and legendary 4X4 capability.'
  },
  {
    id: 'rr',
    name: 'Range Rover Sport',
    category: 'Luxury SUV',
    price: '₹3.20 Cr',
    transmission: 'Automatic',
    topSpeed: '242 km/h',
    fuel: 'Petrol V8',
    seats: '5 Seater',
    image: '/images/rr1.png',
    desc: 'Unmatched British luxury paired with dynamic V8 supercharged performance and adaptive air suspension.'
  },
  {
    id: 'porsche',
    name: 'Porsche 911 Turbo S',
    category: 'Supercar',
    price: '₹3.35 Cr',
    transmission: 'Automatic',
    topSpeed: '330 km/h',
    fuel: 'Petrol',
    seats: '2 Seater',
    image: '/images/bmw.png',
    desc: 'Iconic sports car with twin-turbocharged flat-six engine delivering unmatched track acceleration.'
  },
  {
    id: 'mercedes',
    name: 'Mercedes-AMG G 63',
    category: 'Luxury SUV',
    price: '₹3.60 Cr',
    transmission: 'Automatic',
    topSpeed: '220 km/h',
    fuel: 'Petrol',
    seats: '5 Seater',
    image: '/images/rr1.png',
    desc: 'The ultimate luxury off-roader with Biturbo V8 engine power and iconic boxy design prestige.'
  },
  {
    id: 'lamborghini',
    name: 'Lamborghini Huracan',
    category: 'Supercar',
    price: '₹4.99 Cr',
    transmission: 'Automatic',
    topSpeed: '325 km/h',
    fuel: 'Petrol',
    seats: '2 Seater',
    image: '/images/bmw.png',
    desc: 'Naturally aspirated V10 supercar delivering heart-pounding Italian exhaust notes and aerodynamic perfection.'
  }
];

async function readApiResponse(response) {
  const responseText = await response.text();

  let data;

  try {
    data = JSON.parse(responseText);
  } catch {
    console.error(
      'API returned a non-JSON response:',
      response.url,
      response.status,
      responseText.slice(0, 500)
    );

    throw new Error(
      `API returned HTML/text instead of JSON. URL: ${response.url}. ` +
      'Check the backend server and API route.'
    );
  }

  if (!response.ok) {
    throw new Error(
      data.message ||
      data.error ||
      `Request failed with status ${response.status}.`
    );
  }

  return data;
}

function convertPriceToNumber(price) {
  if (typeof price === 'number') {
    return price;
  }

  const priceText = String(price ?? '')
    .trim()
    .replace(/,/g, '');

  const match = priceText.match(/[\d]+(?:\.\d+)?/);

  if (!match) {
    return NaN;
  }

  let amount = Number(match[0]);

  if (/cr(?:ore)?s?/i.test(priceText)) {
    amount *= 10000000;
  } else if (/lakh|lac/i.test(priceText)) {
    amount *= 100000;
  }

  return amount;
}

function formatPrice(price) {
  if (typeof price === 'string' && /[₹a-z]/i.test(price)) {
    return price;
  }

  const numericPrice = Number(price);

  if (!Number.isFinite(numericPrice)) {
    return String(price ?? '');
  }

  return `₹${numericPrice.toLocaleString('en-IN')}`;
}

export default function CarDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  const readInventory = (key) => {
    try {
      const data = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error(`Error reading ${key}:`, error);
      return [];
    }
  };

  const updateLocalInventory = (updatedCar) => {
    const inventoryKeys = [
      'driveMartGlobalInventory',
      'adminCarsInventory',
      'websiteCarsList'
    ];

    inventoryKeys.forEach((key) => {
      const inventory = readInventory(key);

      const updatedInventory = inventory.map((item) => {
        const itemId = String(item.id ?? item.carId ?? '');

        if (itemId === String(updatedCar.id)) {
          return {
            ...item,
            status: updatedCar.status,
            purchasedBy: updatedCar.purchasedBy,
            purchasedAt: updatedCar.purchasedAt
          };
        }

        return item;
      });

      localStorage.setItem(key, JSON.stringify(updatedInventory));
    });
  };

  // Load car details
  useEffect(() => {
    let cancelled = false;

    const loadCar = async () => {
      setLoading(true);

      try {
        const adminCars = readInventory('adminCarsInventory');

        const formattedAdminCars = adminCars.map((item) => ({
          ...item,
          id: String(item.id ?? item.carId ?? ''),
          category: item.category || 'Luxury Automobile',
          transmission: item.transmission || 'Automatic',
          topSpeed: item.topSpeed || '250 km/h',
          fuel:
            item.fuel ||
            (item.category === 'Electric / Hybrid' ? 'Electric' : 'Petrol'),
          seats: item.seats || '4 Seater',
          image: item.image || '/images/bmw.png',
          desc: item.desc || 'Explore this vehicle from DriveMart.',
          status: item.status || 'Available'
        }));

        const allLocalCars = [...defaultCars, ...formattedAdminCars];

        let selectedCar = allLocalCars.find(
          (item) =>
            String(item.id).toLowerCase() === String(id).toLowerCase()
        );

        const response = await fetch(API_URL);
        const databaseCars = await readApiResponse(response);

        if (!Array.isArray(databaseCars)) {
          throw new Error('Cars API did not return a valid array.');
        }

        const databaseCar = databaseCars.find(
          (item) => String(item.carId) === String(id)
        );

        if (databaseCar) {
          const localCar = allLocalCars.find(
            (item) => String(item.id) === String(databaseCar.carId)
          );

          selectedCar = {
            ...(localCar || {}),
            id: String(databaseCar.carId),
            name: databaseCar.name || localCar?.name || 'Car',
            price: databaseCar.price ?? localCar?.price ?? 0,
            image: databaseCar.image || localCar?.image || '/images/bmw.png',
            status: databaseCar.status || 'Available',
            purchasedBy: databaseCar.purchasedBy || null,
            purchasedAt: databaseCar.purchasedAt || null,
            category: localCar?.category || 'Luxury Automobile',
            transmission: localCar?.transmission || 'Automatic',
            topSpeed: localCar?.topSpeed || '250 km/h',
            fuel: localCar?.fuel || 'Petrol',
            seats: localCar?.seats || '4 Seater',
            desc: localCar?.desc || 'Explore this vehicle from DriveMart.'
          };
        }

        if (!cancelled) {
          setCar(selectedCar || null);
        }
      } catch (error) {
        console.error('Unable to load car:', error);

        if (!cancelled) {
          setCar(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadCar();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Purchase car
  const handlePurchase = async () => {
    if (purchasing) return;

    const userEmail = (localStorage.getItem('email') || '')
      .trim()
      .toLowerCase();

    const role = (localStorage.getItem('role') || '')
      .trim()
      .toLowerCase();

    if (!userEmail) {
      alert('Please login first to purchase this car.');
      navigate('/login');
      return;
    }

    if (role === 'admin') {
      alert(
        'Admin account cannot purchase cars. Please login with a customer account.'
      );
      return;
    }

    if (!car?.id || !car?.name) {
      alert('Car details are missing. Please reload the page.');
      return;
    }

    if (car.status === 'Sold Out') {
      alert('Sorry! This car has already been sold.');
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to purchase ${car.name} for ${formatPrice(car.price)}?`
    );

    if (!confirmed) return;

    setPurchasing(true);

    try {
      // Step 1: Read database inventory
      const inventoryResponse = await fetch(API_URL);
      const databaseCars = await readApiResponse(inventoryResponse);

      if (!Array.isArray(databaseCars)) {
        throw new Error('Invalid response received from cars API.');
      }

      let existingCar = databaseCars.find(
        (item) => String(item.carId) === String(car.id)
      );

      // Step 2: Sync car if it does not exist in MongoDB
      if (!existingCar) {
        const numericPrice = convertPriceToNumber(car.price);

        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
          throw new Error(
            'Invalid car price. Please contact the administrator.'
          );
        }

        const syncResponse = await fetch(`${API_URL}/sync`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            id: String(car.id),
            name: car.name,
            price: numericPrice,
            image: car.image || ''
          })
        });

        const syncResult = await readApiResponse(syncResponse);
        existingCar = syncResult.car || syncResult;

        if (!existingCar?.carId) {
          throw new Error(
            'Car was not returned by the sync API. Check the backend /sync route.'
          );
        }
      }

      // Step 3: Check current availability
      if (existingCar.status === 'Sold Out') {
        setCar((previous) =>
          previous
            ? {
                ...previous,
                status: 'Sold Out',
                purchasedBy: existingCar.purchasedBy || null,
                purchasedAt: existingCar.purchasedAt || null
              }
            : previous
        );

        alert('This car has already been sold. Please choose another car.');
        return;
      }

      // Step 4: Purchase car in MongoDB
      const purchaseResponse = await fetch(
        `${API_URL}/${encodeURIComponent(String(car.id))}/purchase`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userId: userEmail
          })
        }
      );

      const purchaseResult = await readApiResponse(purchaseResponse);
      const databaseCar = purchaseResult.car || purchaseResult;

      if (!databaseCar?.carId) {
        throw new Error(
          'Purchase response does not contain car details. Check the backend purchase route.'
        );
      }

      // Step 5: Update car details
      const purchasedCar = {
        ...car,
        id: String(databaseCar.carId),
        carId: String(databaseCar.carId),
        name: databaseCar.name || car.name,
        price: databaseCar.price ?? car.price,
        image: databaseCar.image || car.image,
        status: databaseCar.status || 'Sold Out',
        purchasedBy: databaseCar.purchasedBy || userEmail,
        purchasedAt: databaseCar.purchasedAt || new Date().toISOString()
      };

      setCar(purchasedCar);
      updateLocalInventory(purchasedCar);

      const purchaseDate = new Date(
        purchasedCar.purchasedAt
      ).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });

      localStorage.setItem(
        'lastCarPurchase',
        JSON.stringify({
          ...purchasedCar,
          carId: purchasedCar.id,
          carName: purchasedCar.name,
          price: purchasedCar.price,
          purchasedBy: userEmail,
          purchasedAt: purchasedCar.purchasedAt,
          purchaseDate,
          status: 'Purchase Successful'
        })
      );

      // Step 6: Navigate to Thank You page with ALL car details
      navigate('/thank-you', {
        state: {
          purchaseSuccess: true,
          car: {
            ...purchasedCar,
            id: purchasedCar.id,
            carId: purchasedCar.id,
            name: purchasedCar.name,
            price: purchasedCar.price,
            image: purchasedCar.image,
            category: purchasedCar.category,
            transmission: purchasedCar.transmission,
            topSpeed: purchasedCar.topSpeed,
            fuel: purchasedCar.fuel,
            seats: purchasedCar.seats,
            desc: purchasedCar.desc,
            status: purchasedCar.status,
            purchasedBy: purchasedCar.purchasedBy,
            purchasedAt: purchasedCar.purchasedAt
          },
          purchaseDate
        }
      });
    } catch (error) {
      console.error('Purchase error:', error);

      alert(
        error.message ||
        'Cannot connect to the server. Please try again.'
      );
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', color: '#64748b' }}>
        <h2>Loading car details...</h2>
      </div>
    );
  }

  if (!car) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', color: '#64748b' }}>
        <h2>Car model details not found.</h2>

        <button
          onClick={() => navigate('/car')}
          style={{
            marginTop: '16px',
            padding: '10px 20px',
            background: '#06b6d4',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          Back to Catalog
        </button>
      </div>
    );
  }

  const isSoldOut = car.status === 'Sold Out';

  return (
    <div
      style={{
        padding: '40px 20px',
        maxWidth: '1000px',
        margin: '0 auto',
        fontFamily: 'Segoe UI, sans-serif'
      }}
    >
      <button
        onClick={() => navigate('/car')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontWeight: 'bold',
          color: '#06b6d4',
          fontSize: '1rem',
          marginBottom: '24px'
        }}
      >
        <ArrowLeft size={20} />
        Back to Inventory
      </button>

      <div
        style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '32px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 30px rgba(0,0,0,0.04)'
        }}
      >
        <div
          style={{
            textAlign: 'center',
            background: '#f8fafc',
            padding: '30px',
            borderRadius: '16px',
            marginBottom: '24px',
            position: 'relative'
          }}
        >
          <img
            src={car.image}
            alt={car.name}
            style={{
              maxWidth: '100%',
              maxHeight: '280px',
              objectFit: 'contain'
            }}
          />

          {isSoldOut && (
            <span
              style={{
                position: 'absolute',
                top: '18px',
                right: '18px',
                background: '#dc2626',
                color: '#fff',
                padding: '10px 16px',
                borderRadius: '8px',
                fontWeight: '800',
                letterSpacing: '1px'
              }}
            >
              SOLD OUT
            </span>
          )}
        </div>

        <div style={{ marginBottom: '20px' }}>
          <span
            style={{
              background: 'rgba(6, 182, 212, 0.1)',
              color: '#06b6d4',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '0.82rem',
              fontWeight: 'bold'
            }}
          >
            {car.category}
          </span>

          <h1
            style={{
              fontSize: '2.2rem',
              fontWeight: '800',
              color: '#0f172a',
              margin: '12px 0 6px'
            }}
          >
            {car.name}
          </h1>

          <p style={{ color: '#64748b', fontSize: '1rem', lineHeight: '1.6' }}>
            {car.desc}
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '16px',
            padding: '20px',
            background: '#f8fafc',
            borderRadius: '14px',
            marginBottom: '32px',
            border: '1px solid #f1f5f9'
          }}
        >
          <div>
            <Gauge size={18} color="#06b6d4" />
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '4px 0' }}>
              Top Speed
            </p>
            <strong style={{ color: '#0f172a' }}>{car.topSpeed}</strong>
          </div>

          <div>
            <Fuel size={18} color="#e11d48" />
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '4px 0' }}>
              Fuel & Engine
            </p>
            <strong style={{ color: '#0f172a' }}>{car.fuel}</strong>
          </div>

          <div>
            <Users size={18} color="#10b981" />
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '4px 0' }}>
              Seating Capacity
            </p>
            <strong style={{ color: '#0f172a' }}>{car.seats}</strong>
          </div>

          <div>
            <Car size={18} color="#f59e0b" />
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '4px 0' }}>
              Transmission
            </p>
            <strong style={{ color: '#0f172a' }}>{car.transmission}</strong>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '20px',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '20px',
            borderTop: '1px solid #f1f5f9'
          }}
        >
          <div>
            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>
              Ex-Showroom Acquisition Price
            </span>

            <h2
              style={{
                fontSize: '2rem',
                color: isSoldOut ? '#dc2626' : '#0891b2',
                margin: '4px 0 0',
                fontWeight: '800'
              }}
            >
              {formatPrice(car.price)}
            </h2>
          </div>

          <button
            onClick={handlePurchase}
            disabled={isSoldOut || purchasing}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              padding: '14px 36px',
              background: isSoldOut ? '#64748b' : '#06b6d4',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1.05rem',
              fontWeight: '700',
              cursor: isSoldOut || purchasing ? 'not-allowed' : 'pointer',
              opacity: purchasing ? 0.7 : 1,
              boxShadow: isSoldOut ? 'none' : '0 4px 15px rgba(6, 182, 212, 0.3)'
            }}
          >
            {isSoldOut ? (
              'SOLD OUT'
            ) : purchasing ? (
              'Processing Purchase...'
            ) : (
              <>
                <CheckCircle size={20} />
                Buy Now
              </>
            )}
          </button>
        </div>

        {isSoldOut && (
          <p
            style={{
              marginTop: '18px',
              color: '#dc2626',
              fontWeight: '600',
              textAlign: 'right'
            }}
          >
            This car has already been purchased and is no longer available.
          </p>
        )}
      </div>
    </div>
  );
}
