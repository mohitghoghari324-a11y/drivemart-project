import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users, Car, Shield, Trash2, PlusCircle, LogOut, User,
  ClipboardList, CheckCircle, Edit3, X, RefreshCw, Home
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}/api/cars`;
const MAX_CARS = 15;

const makeEmptyCar = () => ({
  id: `CAR-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
  name: "",
  price: "",
  category: "Luxury SUV",
  topSpeed: "",
  fuel: "Petrol",
  image: "",
  status: "Available",
});

function formatPrice(price) {
  const amount = Number(price);

  if (price === "" || price == null || !Number.isFinite(amount)) {
    return "Price not set";
  }

  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }

  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} Lakh`;
  }

  return `₹${amount.toLocaleString("en-IN")}`;
}

function normalizeCar(car) {
  return {
    ...car,
    id: String(car.carId || car.id || ""),
    carId: String(car.carId || car.id || ""),
    name: car.name || "",
    price: car.price ?? "",
    category: car.category || "Luxury SUV",
    topSpeed: car.topSpeed || "",
    fuel: car.fuel || "Petrol",
    image: car.image || "",
    status: car.status || "Available",
  };
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      return reject(new Error("Please select a valid image file."));
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Unable to read image."));

    reader.onload = () => {
      const image = new Image();

      image.onerror = () => reject(new Error("Unable to open image."));

      image.onload = () => {
        const ratio = Math.min(
          500 / image.width,
          350 / image.height,
          1
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(
          1,
          Math.round(image.width * ratio)
        );

        canvas.height = Math.max(
          1,
          Math.round(image.height * ratio)
        );

        const context = canvas.getContext("2d");

        if (!context) {
          return reject(new Error("Unable to compress image."));
        }

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        resolve(canvas.toDataURL("image/jpeg", 0.5));
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("inventory");
  const [cars, setCars] = useState([]);
  const [draftCars, setDraftCars] = useState([makeEmptyCar()]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [usersList, setUsersList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);

  const [profile, setProfile] = useState(() => {
    let saved = {};

    try {
      saved = JSON.parse(
        localStorage.getItem("driveMartAdminProfile") || "{}"
      );
    } catch {
      saved = {};
    }

    return {
      name:
        saved.name ||
        localStorage.getItem("name") ||
        "DriveMart Admin",

      email:
        saved.email ||
        localStorage.getItem("email") ||
        "admin@drivemart.com",

      phone:
        saved.phone ||
        localStorage.getItem("phone") ||
        "",

      city:
        saved.city ||
        localStorage.getItem("city") ||
        "Surat",
    };
  });

  async function loadCarsFromDatabase(showError = true) {
    try {
      setLoading(true);

      const response = await fetch(API_URL);
      const data = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load cars from database."
        );
      }

      if (!Array.isArray(data)) {
        throw new Error("Server returned an invalid car list.");
      }

      setCars(data.map(normalizeCar));
    } catch (error) {
      console.error("Load cars error:", error);

      if (showError) {
        setMessage(
          `${error.message} Check that the backend is running.`
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCarsFromDatabase();

    try {
      const users = JSON.parse(
        localStorage.getItem("registeredUsersList") || "[]"
      );

      const bookings = JSON.parse(
        localStorage.getItem("allBookingsList") ||
        localStorage.getItem("driveMartBookings") ||
        "[]"
      );

      setUsersList(Array.isArray(users) ? users : []);
      setBookingsList(Array.isArray(bookings) ? bookings : []);
    } catch (error) {
      console.error("Dashboard data error:", error);
      setUsersList([]);
      setBookingsList([]);
    }
  }, []);

  function updateDraft(index, field, value) {
    setDraftCars(previous =>
      previous.map((car, i) =>
        i === index
          ? { ...car, [field]: value }
          : car
      )
    );
  }

  async function handleImageChange(index, file) {
    if (!file) return;

    try {
      setMessage("Compressing image...");

      const image = await compressImage(file);

      updateDraft(index, "image", image);
      setMessage("Image is ready.");
    } catch (error) {
      setMessage(error.message || "Image upload failed.");
    }
  }

  function addCarForm() {
    if (draftCars.length >= MAX_CARS) {
      return setMessage(
        "You can add a maximum of 15 cars at a time."
      );
    }

    setDraftCars(previous => [
      ...previous,
      makeEmptyCar(),
    ]);

    setMessage("");
  }

  function removeCarForm(index) {
    setDraftCars(previous => {
      const updated = previous.filter(
        (_, i) => i !== index
      );

      return updated.length
        ? updated
        : [makeEmptyCar()];
    });
  }

  function resetForms() {
    setDraftCars([makeEmptyCar()]);
    setEditingId(null);
    setMessage("");
  }

  function validateCar(car, currentId = null) {
    const name = String(car.name || "").trim();

    if (!name) {
      return "Please enter the car model name.";
    }

    const duplicate = cars.some(existing =>
      String(existing.name || "")
        .trim()
        .toLowerCase() === name.toLowerCase() &&
      String(existing.carId || existing.id) !==
        String(currentId ?? "")
    );

    if (duplicate) {
      return "This car name already exists. Please enter a unique car name.";
    }

    const price = Number(
      String(car.price).replace(/[₹,\s]/g, "")
    );

    if (
      !String(car.price).trim() ||
      !Number.isFinite(price)
    ) {
      return "Please enter a valid car price.";
    }

    if (price <= 5000000) {
      return "Car price must be greater than ₹50 lakh.";
    }

    if (price >= 5000000000) {
      return "Car price must be less than ₹500 crore.";
    }

    if (!car.image) {
      return "Please upload a car photo.";
    }

    return "";
  }

  async function publishAllCars() {
    if (loading) return;

    const carsToPublish = draftCars.filter(
      car =>
        car.name.trim() ||
        String(car.price).trim() ||
        car.image
    );

    if (!carsToPublish.length) {
      return setMessage(
        "Please enter the details of at least one car."
      );
    }

    if (carsToPublish.length > MAX_CARS) {
      return setMessage(
        "You can publish a maximum of 15 cars at a time."
      );
    }

    for (const car of carsToPublish) {
      const error = validateCar(car, editingId);

      if (error) return setMessage(error);
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(`${API_URL}/bulk-sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cars: carsToPublish.map(car => ({
            id: car.id,
            name: car.name.trim(),
            price: Number(
              String(car.price).replace(/[₹,\s]/g, "")
            ),
            image: car.image || "",
          })),
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to publish cars."
        );
      }

      await loadCarsFromDatabase(false);

      setDraftCars([makeEmptyCar()]);
      setEditingId(null);
      setMessage("Cars successfully saved to MongoDB.");
    } catch (error) {
      console.error("Publish cars error:", error);

      setMessage(
        error.message || "Unable to publish cars."
      );
    } finally {
      setLoading(false);
    }
  }

  function editCar(car) {
    setEditingId(car.carId || car.id);

    setDraftCars([
      {
        ...makeEmptyCar(),
        ...car,
        id: car.carId || car.id,
        price: String(car.price ?? ""),
      },
    ]);

    setActiveTab("inventory");
    setMessage("Edit the details and click Save Changes.");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function saveEditedCar() {
    if (!editingId || loading) return;

    const car = draftCars[0];
    const error = validateCar(car, editingId);

    if (error) return setMessage(error);

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(`${API_URL}/sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingId,
          name: car.name.trim(),
          price: Number(
            String(car.price).replace(/[₹,\s]/g, "")
          ),
          image: car.image || "",
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to update car."
        );
      }

      await loadCarsFromDatabase(false);

      resetForms();
      setMessage("Car updated successfully in MongoDB.");
    } catch (error) {
      console.error("Update car error:", error);

      setMessage(
        error.message || "Unable to update car."
      );
    } finally {
      setLoading(false);
    }
  }

  async function deleteCar(car) {
    const carId = car.carId || car.id;

    if (!carId || loading) return;

    if (
      !window.confirm(
        `Delete "${car.name}" permanently from inventory?`
      )
    ) {
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(carId)}`,
        { method: "DELETE" }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to delete car."
        );
      }

      setCars(previous =>
        previous.filter(
          item =>
            String(item.carId || item.id) !==
            String(carId)
        )
      );

      if (String(editingId) === String(carId)) {
        setDraftCars([makeEmptyCar()]);
        setEditingId(null);
      }

      [
        "driveMartGlobalInventory",
        "adminCarsInventory",
        "websiteCarsList",
      ].forEach(key => {
        try {
          const saved = JSON.parse(
            localStorage.getItem(key) || "[]"
          );

          if (Array.isArray(saved)) {
            localStorage.setItem(
              key,
              JSON.stringify(
                saved.filter(
                  item =>
                    String(item.carId || item.id) !==
                    String(carId)
                )
              )
            );
          }
        } catch (error) {
          console.error(`Could not clean ${key}:`, error);
        }
      });

      setMessage("Car permanently deleted from MongoDB.");
    } catch (error) {
      console.error("Delete car error:", error);

      setMessage(
        error.message || "Car delete failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function deleteAllCars() {
    if (loading) return;

    if (cars.length === 0) {
      setMessage("There are no cars to delete.");
      return;
    }

    const confirmed = window.confirm(
      `WARNING: Permanently delete all ${cars.length} cars from MongoDB? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        `${API_URL}/delete-all`,
        { method: "DELETE" }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to delete all cars."
        );
      }

      setCars([]);
      setDraftCars([makeEmptyCar()]);
      setEditingId(null);

      [
        "driveMartGlobalInventory",
        "adminCarsInventory",
        "websiteCarsList",
      ].forEach(key => localStorage.removeItem(key));

      setMessage(
        `All cars deleted successfully. Deleted: ${
          result.deletedCount ?? "all"
        }.`
      );
    } catch (error) {
      console.error("Delete all cars error:", error);

      setMessage(
        error.message || "Unable to delete all cars."
      );
    } finally {
      setLoading(false);
    }
  }

  function saveProfile(event) {
    event.preventDefault();

    try {
      localStorage.setItem(
        "driveMartAdminProfile",
        JSON.stringify(profile)
      );

      localStorage.setItem("name", profile.name);
      localStorage.setItem("email", profile.email);
      localStorage.setItem("phone", profile.phone);
      localStorage.setItem("city", profile.city);

      setMessage("Profile saved successfully.");
    } catch {
      setMessage("Failed to save profile.");
    }
  }

  function handleLogout() {
    ["role", "name", "email", "phone", "city"].forEach(
      key => localStorage.removeItem(key)
    );

    navigate("/login");
  }

  const filteredCars = cars.filter(car =>
    `${car.name} ${car.id} ${car.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const availableCount = cars.filter(
    car => car.status === "Available"
  ).length;

  // Car Booking: purchased cars from MongoDB
  const purchasedCars = cars.filter(car =>
    ["sold", "sold out"].includes(
      String(car.status || "").toLowerCase()
    ) || Boolean(car.purchasedBy)
  );

  function getCustomerName(purchasedBy) {
    if (!purchasedBy) {
      return "Customer not identified";
    }

    const customer = usersList.find(user =>
      String(
        user.id ||
        user._id ||
        user.userId ||
        user.email ||
        ""
      ).toLowerCase() === String(purchasedBy).toLowerCase()
    );

    return customer
      ? customer.name ||
          customer.fullName ||
          customer.email ||
          String(purchasedBy)
      : String(purchasedBy);
  }

  // Polished Modern Light Styles
  const inputStyle = {
    width: "100%",
    padding: "11px 14px",
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    color: "#0f172a",
    fontSize: "0.92rem",
    boxSizing: "border-box",
    outline: "none",
    transition: "all 0.2s ease",
  };

  const labelStyle = {
    display: "block",
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "#475569",
    marginBottom: "7px",
  };

  const buttonStyle = {
    padding: "10px 16px",
    border: "none",
    borderRadius: "10px",
    fontWeight: "600",
    fontSize: "0.9rem",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
  };

  const cardStyle = {
    background: "#ffffff",
    padding: "24px 28px",
    borderRadius: "16px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 2px 6px -1px rgba(0, 0, 0, 0.04), 0 1px 4px -1px rgba(0, 0, 0, 0.02)",
  };

  const headingStyle = {
    fontSize: "1.75rem",
    fontWeight: "800",
    letterSpacing: "-0.5px",
    margin: "0 0 6px",
    color: "#0f172a",
  };

  const tabs = [
    {
      id: "profile",
      label: "Admin Profile",
      icon: <User size={18} />,
    },
    {
      id: "users",
      label: "Registered Users",
      icon: <Users size={18} />,
    },
    {
      id: "inventory",
      label: "Manage Inventory",
      icon: <Car size={18} />,
    },
    {
      id: "bookings",
      label: "Test Drive Booking",
      icon: <ClipboardList size={18} />,
    },
    {
      id: "carBookings",
      label: "Car Booking",
      icon: <Car size={18} />,
    },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div>
          <div className="admin-brand">
            <div className="brand-icon-wrapper">
              <Shield size={22} color="#0891b2" />
            </div>
            <h2>Admin Console</h2>
          </div>

          <nav className="admin-nav">
            {tabs.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setMessage("");
                }}
                className={`nav-button ${
                  activeTab === tab.id ? "active" : ""
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <button
            type="button"
            onClick={() => navigate("/")}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              width: "100%",
              padding: "11px",
              background: "#f0fdfa",
              color: "#0891b2",
              border: "1px solid #ccfbf1",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "0.9rem",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            className="home-nav-button"
          >
            <Home size={17} />
            Back to Home
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="logout-button"
          >
            <LogOut size={17} />
            Logout Session
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {message && (
          <div className="message-box" role="status">
            {message}
          </div>
        )}

        {/* Admin Profile */}
        {activeTab === "profile" && (
          <section>
            <h1 style={headingStyle}>
              Admin Profile &amp; Security
            </h1>

            <p className="description">
              Manage your administrator profile and contact details.
            </p>

            <div style={cardStyle}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: "700", margin: 0, color: "#0f172a" }}>
                  {profile.name}
                </h2>
                <span className="admin-badge">
                  SUPER ADMIN
                </span>
              </div>

              <form
                onSubmit={saveProfile}
                className="form-grid"
              >
                <div>
                  <label style={labelStyle}>
                    Admin Name
                  </label>

                  <input
                    style={inputStyle}
                    value={profile.name}
                    onChange={e =>
                      setProfile({
                        ...profile,
                        name: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label style={labelStyle}>
                    Email Address
                  </label>

                  <input
                    style={inputStyle}
                    type="email"
                    value={profile.email}
                    onChange={e =>
                      setProfile({
                        ...profile,
                        email: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label style={labelStyle}>
                    Phone Contact
                  </label>

                  <input
                    style={inputStyle}
                    value={profile.phone}
                    onChange={e =>
                      setProfile({
                        ...profile,
                        phone: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label style={labelStyle}>
                    Base City
                  </label>

                  <input
                    style={inputStyle}
                    value={profile.city}
                    onChange={e =>
                      setProfile({
                        ...profile,
                        city: e.target.value,
                      })
                    }
                  />
                </div>

                <button
                  type="submit"
                  style={{
                    ...buttonStyle,
                    background: "#0891b2",
                    color: "#fff",
                    boxShadow: "0 2px 8px rgba(8, 145, 178, 0.25)",
                  }}
                >
                  Save Profile Changes
                </button>
              </form>
            </div>
          </section>
        )}

        {/* Registered Users */}
        {activeTab === "users" && (
          <section>
            <h1 style={headingStyle}>
              Registered Client Accounts
            </h1>

            <p className="description">
              View registered customer and user accounts.
            </p>

            <div
              style={{
                ...cardStyle,
                overflowX: "auto",
                padding: 0,
              }}
            >
              <table>
                <thead>
                  <tr>
                    <th>Client Name</th>
                    <th>Email Address</th>
                    <th>Phone Number</th>
                    <th>City</th>
                  </tr>
                </thead>

                <tbody>
                  {usersList.filter(user => {
                    const role = String(
                      user.role || "user"
                    ).trim().toLowerCase();

                    return role === "user";
                  }).length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="empty-cell"
                      >
                        No registered users found.
                      </td>
                    </tr>
                  ) : (
                    usersList
                      .filter(user => {
                        const role = String(
                          user.role || "user"
                        ).trim().toLowerCase();

                        return role === "user";
                      })
                      .map((user, index) => (
                        <tr
                          key={
                            user.id ||
                            user._id ||
                            user.email ||
                            index
                          }
                        >
                          <td>
                            <strong>
                              {user.name ||
                                user.fullName ||
                                "User"}
                            </strong>
                          </td>

                          <td>
                            {user.email || "Not provided"}
                          </td>

                          <td>
                            {user.phone || "Not provided"}
                          </td>

                          <td>
                            {user.city || "Not provided"}
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Manage Inventory */}
        {activeTab === "inventory" && (
          <section>
            <div className="section-heading">
              <div>
                <h1 style={headingStyle}>
                  Car Inventory Control
                </h1>

                <p className="description">
                  Add, edit and delete car listings stored in MongoDB.
                </p>
              </div>

              <div className="action-row">
                <button
                  type="button"
                  onClick={() => loadCarsFromDatabase()}
                  disabled={loading}
                  style={{
                    ...buttonStyle,
                    background: "#f0f9ff",
                    color: "#0369a1",
                    border: "1px solid #bae6fd",
                  }}
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>

                <button
                  type="button"
                  onClick={deleteAllCars}
                  disabled={loading || cars.length === 0}
                  style={{
                    ...buttonStyle,
                    background: "#fee2e2",
                    color: "#dc2626",
                    border: "1px solid #fecaca",
                  }}
                  className="danger-outline-button"
                >
                  <Trash2 size={16} />
                  Delete All Cars
                </button>
              </div>
            </div>

            <div className="stats-grid">
              <div style={cardStyle} className="stat-card">
                <p>Total Cars in Fleet</p>
                <h2>{cars.length}</h2>
              </div>

              <div style={cardStyle} className="stat-card">
                <p>Available Cars</p>
                <h2 style={{ color: "#16a34a" }}>
                  {availableCount}
                </h2>
              </div>

              <div style={cardStyle} className="stat-card">
                <p>Maximum Cars Per Batch</p>
                <h2 style={{ color: "#0284c7" }}>
                  {MAX_CARS}
                </h2>
              </div>
            </div>

            <div
              style={{
                ...cardStyle,
                marginBottom: "25px",
              }}
            >
              <h2 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "16px", color: "#0f172a" }}>
                {editingId
                  ? "Edit Car Details"
                  : "Add Car Listings"}
              </h2>

              {draftCars.map((car, index) => (
                <div
                  className="draft-card"
                  key={car.id}
                >
                  <div className="draft-heading">
                    <h3>
                      {editingId
                        ? "Car Details"
                        : `Car ${index + 1}`}
                    </h3>

                    {!editingId &&
                      draftCars.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            removeCarForm(index)
                          }
                          style={{
                            ...buttonStyle,
                            background: "#fee2e2",
                            color: "#b91c1c",
                            padding: "6px 12px",
                            fontSize: "0.82rem",
                          }}
                        >
                          <X size={15} />
                          Remove
                        </button>
                      )}
                  </div>

                  <div className="form-grid">
                    <div>
                      <label style={labelStyle}>
                        Car Model Name *
                      </label>

                      <input
                        style={inputStyle}
                        placeholder="e.g. BMW M5 Competition"
                        value={car.name}
                        onChange={e =>
                          updateDraft(
                            index,
                            "name",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>
                        Car Price (INR) *
                      </label>

                      <input
                        style={inputStyle}
                        type="number"
                        min="5000001"
                        max="4999999999"
                        step="1"
                        placeholder="Enter amount between 50 Lakh & 500 Crore"
                        value={car.price}
                        onChange={e =>
                          updateDraft(
                            index,
                            "price",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>
                        Category
                      </label>

                      <select
                        style={inputStyle}
                        value={car.category}
                        onChange={e =>
                          updateDraft(
                            index,
                            "category",
                            e.target.value
                          )
                        }
                      >
                        <option>Luxury SUV</option>
                        <option>Supercar</option>
                        <option>Electric / Hybrid</option>
                        <option>Off-Road SUV</option>
                        <option>Sedan</option>
                        <option>Hatchback</option>
                        <option>Sports Car</option>
                      </select>
                    </div>

                    <div>
                      <label style={labelStyle}>
                        Top Speed
                      </label>

                      <input
                        style={inputStyle}
                        placeholder="e.g. 305 km/h"
                        value={car.topSpeed}
                        onChange={e =>
                          updateDraft(
                            index,
                            "topSpeed",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>
                        Fuel Type
                      </label>

                      <select
                        style={inputStyle}
                        value={car.fuel}
                        onChange={e =>
                          updateDraft(
                            index,
                            "fuel",
                            e.target.value
                          )
                        }
                      >
                        <option>Petrol</option>
                        <option>Diesel</option>
                        <option>Electric</option>
                        <option>Hybrid</option>
                        <option>CNG</option>
                      </select>
                    </div>

                    <div>
                      <label style={labelStyle}>
                        Upload Car Photo
                      </label>

                      <input
                        style={inputStyle}
                        type="file"
                        accept="image/*"
                        onChange={e =>
                          handleImageChange(
                            index,
                            e.target.files?.[0]
                          )
                        }
                      />
                    </div>

                    {car.image && (
                      <div>
                        <label style={labelStyle}>
                          Image Preview
                        </label>

                        <img
                          src={car.image}
                          alt={car.name || "Car preview"}
                          className="image-preview"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}

              <div className="action-row">
                {!editingId &&
                  draftCars.length < MAX_CARS && (
                    <button
                      type="button"
                      onClick={addCarForm}
                      style={{
                        ...buttonStyle,
                        background: "#ecfeff",
                        color: "#0891b2",
                        border: "1px solid #cffafe",
                      }}
                    >
                      <PlusCircle size={17} />
                      Add Another Car
                    </button>
                  )}

                {editingId ? (
                  <>
                    <button
                      type="button"
                      onClick={saveEditedCar}
                      disabled={loading}
                      style={{
                        ...buttonStyle,
                        background: "#16a34a",
                        color: "#fff",
                        boxShadow: "0 2px 8px rgba(22, 163, 74, 0.25)",
                      }}
                    >
                      <CheckCircle size={17} />
                      {loading
                        ? "Saving..."
                        : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={resetForms}
                      style={{
                        ...buttonStyle,
                        background: "#f1f5f9",
                        color: "#475569",
                        border: "1px solid #cbd5e1",
                      }}
                    >
                      Cancel Edit
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={publishAllCars}
                      disabled={loading}
                      style={{
                        ...buttonStyle,
                        background: "#0891b2",
                        color: "#fff",
                        boxShadow: "0 2px 8px rgba(8, 145, 178, 0.25)",
                      }}
                    >
                      <PlusCircle size={17} />
                      {loading
                        ? "Please wait..."
                        : "Publish Cars to Inventory"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDraftCars([makeEmptyCar()]);
                        setMessage("");
                      }}
                      style={{
                        ...buttonStyle,
                        background: "#f8fafc",
                        color: "#64748b",
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      Clear Form
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="search-row">
              <input
                style={{
                  ...inputStyle,
                  maxWidth: "450px",
                  background: "#fff",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                }}
                placeholder="Search by car name, ID or category..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div
              style={{
                ...cardStyle,
                overflowX: "auto",
                padding: 0,
              }}
            >
              <table>
                <thead>
                  <tr>
                    <th>Car Photo</th>
                    <th>Model Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCars.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="empty-cell"
                      >
                        {loading
                          ? "Loading cars..."
                          : search
                            ? "No cars match your search."
                            : "No cars found in the database."}
                      </td>
                    </tr>
                  ) : (
                    filteredCars.map(car => (
                      <tr key={car.carId || car.id}>
                        <td>
                          {car.image ? (
                            <img
                              src={car.image}
                              alt={car.name}
                              className="table-car-image"
                            />
                          ) : (
                            <div className="table-car-placeholder">
                              <Car size={22} color="#94a3b8" />
                            </div>
                          )}
                        </td>

                        <td>
                          <strong>{car.name}</strong>
                        </td>

                        <td>
                          <span style={{ color: "#64748b" }}>
                            {car.category || "Luxury SUV"}
                          </span>
                        </td>

                        <td>
                          <strong style={{ color: "#0891b2" }}>
                            {formatPrice(car.price)}
                          </strong>
                        </td>

                        <td>
                          <span className={`status-badge ${String(car.status || "").toLowerCase().includes("sold") ? "sold" : ""}`}>
                            {car.status || "Available"}
                          </span>
                        </td>

                        <td>
                          <div className="action-row" style={{ marginTop: 0 }}>
                            <button
                              type="button"
                              onClick={() => editCar(car)}
                              disabled={loading}
                              style={{
                                ...buttonStyle,
                                background: "#f0f9ff",
                                color: "#0369a1",
                                border: "1px solid #bae6fd",
                                padding: "6px 12px",
                                fontSize: "0.82rem",
                              }}
                            >
                              <Edit3 size={14} />
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteCar(car)}
                              disabled={loading}
                              style={{
                                ...buttonStyle,
                                background: "#fef2f2",
                                color: "#b91c1c",
                                border: "1px solid #fecaca",
                                padding: "6px 12px",
                                fontSize: "0.82rem",
                              }}
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Separate Test Drive Booking Tab */}
        {activeTab === "bookings" && (
          <section>
            <h1 style={headingStyle}>
              Test Drive Booking
            </h1>

            <p className="description">
              View all customer test drive bookings and schedule requests.
            </p>

            <div
              style={{
                ...cardStyle,
                overflowX: "auto",
                padding: 0,
              }}
            >
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Car Model</th>
                    <th>Customer Name</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {bookingsList.length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="empty-cell"
                      >
                        No test drive bookings found.
                      </td>
                    </tr>
                  ) : (
                    bookingsList.map((booking, index) => (
                      <tr key={booking.id || index}>
                        <td>{index + 1}</td>

                        <td>
                          <strong>
                            {booking.carName ||
                              booking.carModel ||
                              "Car Model"}
                          </strong>
                        </td>

                        <td>
                          {booking.name ||
                            booking.userName ||
                            "Customer"}
                        </td>

                        <td>
                          <span className="status-badge">
                            {booking.status || "Confirmed"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Separate Car Booking Tab */}
        {activeTab === "carBookings" && (
          <section>
            <h1 style={headingStyle}>Car Booking</h1>

            <p className="description">
              Purchased car and customer sales order details from the database.
            </p>

            <div
              style={{
                ...cardStyle,
                overflowX: "auto",
              }}
            >
              <div
                className="action-row"
                style={{
                  marginTop: 0,
                  marginBottom: "20px",
                }}
              >
                <div
                  style={{
                    padding: "10px 16px",
                    background: "#ecfeff",
                    border: "1px solid #a5f3fc",
                    borderRadius: "10px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      color: "#0e7490",
                      fontWeight: 600,
                      fontSize: "0.92rem",
                    }}
                  >
                    Total Car Bookings:{" "}
                  </span>

                  <strong style={{ color: "#0891b2", fontSize: "1.05rem" }}>
                    {purchasedCars.length}
                  </strong>
                </div>

                <button
                  type="button"
                  onClick={() => loadCarsFromDatabase()}
                  disabled={loading}
                  style={{
                    ...buttonStyle,
                    background: "#f0f9ff",
                    color: "#0369a1",
                    border: "1px solid #bae6fd",
                  }}
                >
                  <RefreshCw size={16} />
                  Refresh Bookings
                </button>
              </div>

              <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: "12px" }}>
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Car Photo</th>
                      <th>Car Name</th>
                      <th>Car ID</th>
                      <th>Customer Name / ID</th>
                      <th>Price</th>
                      <th>Purchase Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {purchasedCars.length === 0 ? (
                      <tr>
                        <td
                          colSpan="8"
                          className="empty-cell"
                        >
                          {loading
                            ? "Loading car bookings..."
                            : "No purchased cars found."}
                        </td>
                      </tr>
                    ) : (
                      purchasedCars.map((car, index) => (
                        <tr
                          key={car.carId || car.id || index}
                        >
                          <td>{index + 1}</td>

                          <td>
                            {car.image ? (
                              <img
                                src={car.image}
                                alt={car.name || "Car"}
                                className="table-car-image"
                              />
                            ) : (
                              <div className="table-car-placeholder">
                                <Car size={22} color="#94a3b8" />
                              </div>
                            )}
                          </td>

                          <td>
                            <strong>
                              {car.name || "Unknown Car"}
                            </strong>
                          </td>

                          <td style={{ fontFamily: "monospace", fontSize: "0.85rem", color: "#64748b" }}>
                            {car.carId ||
                              car.id ||
                              "Not available"}
                          </td>

                          <td>
                            {getCustomerName(car.purchasedBy)}
                          </td>

                          <td>
                            <strong style={{ color: "#0891b2" }}>
                              {formatPrice(car.price)}
                            </strong>
                          </td>

                          <td style={{ fontSize: "0.88rem", color: "#64748b" }}>
                            {car.purchasedAt &&
                            !Number.isNaN(
                              new Date(car.purchasedAt).getTime()
                            )
                              ? new Date(
                                  car.purchasedAt
                                ).toLocaleString("en-IN")
                              : "Date not available"}
                          </td>

                          <td>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "4px 10px",
                                borderRadius: "9999px",
                                background: "#fee2e2",
                                color: "#b91c1c",
                                fontSize: "0.78rem",
                                fontWeight: 700,
                                whiteSpace: "nowrap",
                              }}
                            >
                              SOLD OUT
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>

      <style>{`
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        .admin-layout {
          display: flex;
          min-height: 100vh;
          background: #f8fafc;
          color: #0f172a;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          line-height: 1.5;
        }

        /* Modern Light Sidebar */
        .admin-sidebar {
          width: 270px;
          flex-shrink: 0;
          padding: 24px 18px;
          background: #ffffff;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 20px;
          box-shadow: 1px 0 8px rgba(0, 0, 0, 0.02);
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
        }

        .admin-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 28px;
          padding: 0 4px;
        }

        .brand-icon-wrapper {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: #ecfeff;
          border: 1px solid #cffafe;
          display: grid;
          place-items: center;
        }

        .admin-brand h2 {
          font-size: 1.22rem;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -0.4px;
        }

        .admin-nav {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .nav-button {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 11px 14px;
          border: 0;
          border-radius: 10px;
          background: transparent;
          color: #64748b;
          text-align: left;
          font-weight: 600;
          font-size: 0.92rem;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .nav-button:hover {
          background: #f1f5f9;
          color: #0f172a;
        }

        .nav-button.active {
          background: #0891b2;
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(8, 145, 178, 0.25);
        }

        .home-nav-button:hover {
          background: #0891b2 !important;
          color: #ffffff !important;
          border-color: #0891b2 !important;
        }

        .logout-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 11px;
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .logout-button:hover {
          background: #dc2626;
          color: #ffffff;
          border-color: #dc2626;
        }

        /* Main Workspace Content */
        .admin-main {
          flex: 1;
          min-width: 0;
          padding: 32px 36px 60px;
          overflow-x: hidden;
        }

        .description {
          color: #64748b;
          font-size: 0.95rem;
          margin: 0 0 24px;
        }

        .message-box {
          padding: 13px 18px;
          margin-bottom: 24px;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 10px;
          color: #15803d;
          font-weight: 600;
          font-size: 0.92rem;
          overflow-wrap: anywhere;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
          margin-top: 20px;
        }

        .form-grid > button {
          align-self: end;
          justify-self: start;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin: 24px 0;
        }

        .stat-card {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 18px -3px rgba(0, 0, 0, 0.05);
        }

        .stats-grid p {
          color: #64748b;
          font-size: 0.88rem;
          font-weight: 600;
          margin: 0 0 6px;
        }

        .stats-grid h2 {
          font-size: 2.1rem;
          font-weight: 800;
          letter-spacing: -0.5px;
          margin: 0;
          color: #0f172a;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 22px;
        }

        .section-heading .description {
          margin-bottom: 0;
        }

        .draft-card {
          padding: 22px;
          margin: 20px 0;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          background: #f8fafc;
        }

        .draft-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 16px;
        }

        .draft-heading h3 {
          color: #0891b2;
          font-size: 1.1rem;
          font-weight: 700;
          margin: 0;
        }

        .image-preview {
          width: 220px;
          max-width: 100%;
          height: 130px;
          object-fit: cover;
          border-radius: 10px;
          border: 1px solid #cbd5e1;
          margin-top: 4px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
        }

        .action-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-top: 18px;
        }

        .search-row {
          margin: 22px 0;
        }

        input:focus, select:focus {
          border-color: #0891b2 !important;
          box-shadow: 0 0 0 3px rgba(8, 145, 178, 0.15) !important;
          background: #ffffff !important;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          min-width: 650px;
          background: #ffffff;
        }

        th, td {
          padding: 14px 18px;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
          font-size: 0.92rem;
        }

        th {
          background: #f8fafc;
          color: #475569;
          font-weight: 700;
          font-size: 0.82rem;
          text-transform: uppercase;
          letter-spacing: 0.6px;
        }

        td {
          color: #334155;
        }

        tbody tr {
          transition: background 0.15s ease;
        }

        tbody tr:hover {
          background: #f8fafc;
        }

        .empty-cell {
          text-align: center;
          padding: 45px 20px;
          color: #64748b;
          font-size: 0.95rem;
        }

        .table-car-image {
          width: 75px;
          height: 50px;
          object-fit: cover;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          display: block;
        }

        .table-car-placeholder {
          width: 75px;
          height: 50px;
          border-radius: 8px;
          background: #f1f5f9;
          display: grid;
          place-items: center;
          border: 1px solid #e2e8f0;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          padding: 5px 11px;
          border-radius: 9999px;
          background: #dcfce7;
          color: #15803d;
          font-size: 0.78rem;
          font-weight: 700;
        }

        .status-badge.sold {
          background: #fee2e2;
          color: #b91c1c;
        }

        .admin-badge {
          display: inline-flex;
          align-items: center;
          padding: 5px 12px;
          border-radius: 9999px;
          background: #e0f2fe;
          color: #0369a1;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        button:active:not(:disabled) {
          transform: scale(0.98);
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 900px) {
          .admin-main {
            padding: 22px 18px;
          }

          .admin-sidebar {
            width: 230px;
          }
        }

        @media (max-width: 768px) {
          .admin-layout {
            flex-direction: column;
          }

          .admin-sidebar {
            width: 100%;
            height: auto;
            position: relative;
          }

          .form-grid, .stats-grid {
            grid-template-columns: 1fr;
          }

          .section-heading {
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
}