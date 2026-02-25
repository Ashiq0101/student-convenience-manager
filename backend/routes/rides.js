const express = require("express");
const Ride = require("../models/Ride");

const router = express.Router();

// Search for rides based on pickupPoint and destination
router.get("/search", async (req, res) => {
    const { pickupPoint, destination } = req.query;
  
    try {
      const query = {
        complete_status: false,
      };
  
      if (pickupPoint) {
        query.pickupPoint = { $regex: pickupPoint, $options: "i" }; // Case-insensitive search for pickupPoint
      }
  
      if (destination) {
        query.destination = { $regex: destination, $options: "i" }; // Case-insensitive search for destination
      }
  
      const rides = await Ride.find(query);
  
      res.json(rides);
    } catch (error) {
      res.status(500).json({ error: "Error fetching rides" });
    }
  });
  

// Book a seat on a ride
router.post("/book/:rideId", async (req, res) => {
    const { rideId } = req.params;
    const { userName } = req.body;
  
    try {
      const ride = await Ride.findById(rideId);
  
      if (!ride) return res.status(404).json({ message: "Ride not found" });
  
      // Check if the user has already booked a seat
      if (ride.bookedSeats.includes(userName)) {
        return res.status(400).json({ message: "You have already booked a seat on this ride" });
      }
  
      // Add the user's name to the bookedSeats array
      ride.bookedSeats.push(userName);
  
      // Decrement availableSeats by 1
      if (ride.availableSeats > 0) {
        ride.availableSeats -= 1;
        await ride.save();
        res.status(200).json({ message: "Seat booked successfully", ride });
      } else {
        res.status(400).json({ message: "No available seats" });
      }
    } catch (error) {
      res.status(500).json({ error: "Seat Already Booked" });
    }
  });
  

module.exports = router;
