import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./ThankYou.css";

function ThankYou() {
    const location = useLocation();
    const navigate = useNavigate();

    const car = location.state?.car || {};
    const purchaseDate = location.state?.purchaseDate || new Date().toLocaleString();

    const carName = car.name || "Your Dream Car";
    const carImage = car.image || "";
    const carPrice = car.price;
    const carId = car.carId || car.id || "N/A";
    const status = car.status || "Sold Out";

    const formatPrice = (price) => {
        if (price === undefined || price === null || price === "") {
            return "Price unavailable";
        }

        if (typeof price === "string" && /₹|lakh|crore|cr/i.test(price)) {
            return price;
        }

        const numericPrice = Number(price);

        if (!Number.isFinite(numericPrice)) {
            return String(price);
        }

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(numericPrice);
    };

    return (
        <main className="thankyou-page">
            <div className="thankyou-glow thankyou-glow-one"></div>
            <div className="thankyou-glow thankyou-glow-two"></div>

            <section className="thankyou-container">
                <div className="thankyou-top">
                    <div className="success-icon">✓</div>

                    <p className="thankyou-eyebrow">
                        DRIVEMART • PURCHASE CONFIRMED
                    </p>

                    <h1>
                        THANK YOU
                        <span>FOR YOUR PURCHASE!</span>
                    </h1>

                    <p className="thankyou-subtitle">
                        Your dream car journey starts here.
                        Thank you for choosing DriveMart!
                    </p>

                    <div className="purchase-badge">
                        <span className="status-dot"></span>
                        PURCHASE SUCCESSFUL
                    </div>
                </div>

                <section className="thankyou-card">
                    <div className="thankyou-car-image">
                        {carImage ? (
                            <img
                                src={carImage}
                                alt={carName}
                                onError={(event) => {
                                    event.currentTarget.style.display = "none";
                                }}
                            />
                        ) : (
                            <div className="car-image-placeholder">
                                <span>🚘</span>
                                <p>Car image unavailable</p>
                            </div>
                        )}

                        <div className="image-label">YOUR NEW RIDE</div>
                    </div>

                    <div className="thankyou-car-details">
                        <p className="details-eyebrow">PURCHASE DETAILS</p>

                        <h2>{carName}</h2>

                        <p className="thankyou-car-description">
                            Thank you for making your purchase with DriveMart.
                            We are delighted to be part of your journey.
                        </p>

                        <div className="thankyou-price-box">
                            <span>Total Car Price</span>
                            <strong>{formatPrice(carPrice)}</strong>
                        </div>

                        <div className="thankyou-detail-grid">
                            <div className="detail-item">
                                <span>CAR ID</span>
                                <strong>{carId}</strong>
                            </div>

                            <div className="detail-item">
                                <span>PURCHASE DATE</span>
                                <strong>{purchaseDate}</strong>
                            </div>

                            <div className="detail-item">
                                <span>ORDER STATUS</span>
                                <strong className="confirmed-text">
                                    ✓ Confirmed
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>AVAILABILITY</span>
                                <strong>{status}</strong>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="thankyou-message">
                    <div className="thankyou-message-icon">✦</div>

                    <div>
                        <h3>THANK YOU FOR TRUSTING DRIVEMART</h3>
                        <p>
                            We appreciate your business! Keep this page for
                            your purchase details. We hope you enjoy every
                            moment of your new car journey.
                        </p>
                    </div>
                </section>

                <div className="thankyou-actions">
                    <button
                        className="thankyou-home-button"
                        onClick={() => navigate("/user-panel")}
                    >
                        <span>👤</span> GO TO USER DASHBOARD
                    </button>

                    <button
                        className="thankyou-purchases-button"
                        onClick={() => navigate("/")}
                    >
                        <span>⌂</span> BACK TO HOME
                    </button>
                </div>

                <footer className="thankyou-footer">
                    <span>DRIVEMART</span>
                    <p>DRIVE YOUR DREAM. LIVE YOUR JOURNEY.</p>
                </footer>
            </section>
        </main>
    );
}

export default ThankYou;