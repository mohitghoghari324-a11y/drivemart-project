
const express = require("express");
const router = express.Router();
const Car = require("../models/car");

// ==========================================
// GET: Fetch all cars from MongoDB
// ==========================================
router.get("/", async (req, res) => {
  try {
    const cars = await Car.find().sort({ createdAt: -1 });

    return res.status(200).json(cars);
  } catch (error) {
    console.error("Get cars error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch cars.",
      error: error.message,
    });
  }
});

// ==========================================
// GET: Fetch purchases for a user
// ==========================================
router.get("/my-purchases/:userId", async (req, res) => {
  try {
    const userId = String(req.params.userId || "").trim();

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required.",
      });
    }

    const cars = await Car.find({
      purchasedBy: userId,
    });

    return res.status(200).json(cars);
  } catch (error) {
    console.error("Get purchases error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch purchases.",
      error: error.message,
    });
  }
});

// ==========================================
// POST: Add or update a single car
// ==========================================
router.post("/sync", async (req, res) => {
  try {
    const {
      id,
      carId,
      name,
      price,
      image,
      status,
    } = req.body;

    const finalCarId = String(carId || id || "").trim();

    if (!finalCarId) {
      return res.status(400).json({
        success: false,
        message: "Car ID is required.",
      });
    }

    const existingCar = await Car.findOne({
      carId: finalCarId,
    });

    const requestedStatus = String(status || "").trim();

    const finalStatus =
      existingCar &&
      ["Sold Out", "Sold"].includes(existingCar.status)
        ? "Sold Out"
        : ["Sold Out", "Sold"].includes(requestedStatus)
        ? "Sold Out"
        : "Available";

    const updateData = {
      carId: finalCarId,
      name: name || "",
      price: Number(price) || 0,
      image: image || "",
      status: finalStatus,
    };

    const car = await Car.findOneAndUpdate(
      { carId: finalCarId },
      {
        $set: updateData,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Car saved successfully.",
      car,
    });
  } catch (error) {
    console.error("Save car error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save car.",
      error: error.message,
    });
  }
});

// ==========================================
// POST: Add or update multiple cars
// ==========================================
router.post("/bulk-sync", async (req, res) => {
  try {
    const { cars } = req.body;

    if (!Array.isArray(cars)) {
      return res.status(400).json({
        success: false,
        message: "Cars must be an array.",
      });
    }

    const savedCars = [];

    for (const item of cars) {
      const carId = String(
        item.carId || item.id || ""
      ).trim();

      if (!carId) {
        continue;
      }

      const existingCar = await Car.findOne({ carId });

      const requestedStatus = String(
        item.status || ""
      ).trim();

      const finalStatus =
        existingCar &&
        ["Sold Out", "Sold"].includes(existingCar.status)
          ? "Sold Out"
          : ["Sold Out", "Sold"].includes(requestedStatus)
          ? "Sold Out"
          : "Available";

      const car = await Car.findOneAndUpdate(
        { carId },
        {
          $set: {
            carId,
            name: item.name || "",
            price: Number(item.price) || 0,
            image: item.image || "",
            status: finalStatus,
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );

      savedCars.push(car);
    }

    return res.status(200).json({
      success: true,
      message: "Cars synced successfully.",
      count: savedCars.length,
      cars: savedCars,
    });
  } catch (error) {
    console.error("Bulk sync error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to sync cars.",
      error: error.message,
    });
  }
});

// ==========================================
// DELETE: Delete ALL cars
// Keep this BEFORE router.delete("/:carId")
// ==========================================
router.delete("/delete-all", async (req, res) => {
  try {
    const result = await Car.deleteMany({});

    console.log(
      "Cars deleted from MongoDB:",
      result.deletedCount
    );

    return res.status(200).json({
      success: true,
      message: "All cars deleted successfully.",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Delete all cars error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete all cars.",
      error: error.message,
    });
  }
});

// ==========================================
// DELETE: Delete ONE car by carId
// ==========================================
router.delete("/:carId", async (req, res) => {
  try {
    const carId = String(
      req.params.carId || ""
    ).trim();

    if (!carId) {
      return res.status(400).json({
        success: false,
        message: "Car ID is required.",
      });
    }

    console.log("Delete request received:", carId);

    const deletedCar = await Car.findOneAndDelete({
      carId,
    });

    if (!deletedCar) {
      return res.status(404).json({
        success: false,
        message: "Car not found in database.",
        carId,
      });
    }

    console.log("Car deleted successfully:", carId);

    return res.status(200).json({
      success: true,
      message: "Car deleted successfully.",
      car: deletedCar,
    });
  } catch (error) {
    console.error("Delete car error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete car.",
      error: error.message,
    });
  }
});

// ==========================================
// POST: Purchase a car
// ==========================================
router.post("/:carId/purchase", async (req, res) => {
  try {
    const carId = String(
      req.params.carId || ""
    ).trim();

    const userId = String(
      req.body?.userId || ""
    ).trim();

    if (!carId || !userId) {
      return res.status(400).json({
        success: false,
        message: "Car ID and User ID are required.",
      });
    }

    // Atomically purchase only an available car.
    // This prevents two requests from purchasing the same car.
    const car = await Car.findOneAndUpdate(
      {
        carId,
        status: { $nin: ["Sold Out", "Sold"] },
      },
      {
        $set: {
          status: "Sold Out",
          purchasedBy: userId,
          purchasedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!car) {
      const existingCar = await Car.findOne({ carId });

      if (!existingCar) {
        return res.status(404).json({
          success: false,
          message: "Car not found.",
          carId,
        });
      }

      return res.status(400).json({
        success: false,
        message: "This car has already been sold.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Car purchased successfully.",
      car,
    });
  } catch (error) {
    console.error("Purchase car error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to purchase car.",
      error: error.message,
    });
  }
});

module.exports = router;
