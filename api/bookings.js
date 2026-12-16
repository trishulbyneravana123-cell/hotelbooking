const { HOTELS } = require("./hotels");

module.exports = (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const {
      roomId,
      customerName,
      customerEmail,
      customerPhone,
      checkInDate,
      checkOutDate,
      numGuests = 2,
      numRooms = 1,
      paymentMethod = "SIMULATED_CARD",
      specialRequests = ""
    } = body;

    let foundHotel = null;
    let foundRoom = null;
    for (const h of HOTELS) {
      const r = h.rooms.find((rm) => Number(rm.id) === Number(roomId));
      if (r) {
        foundHotel = h;
        foundRoom = r;
        break;
      }
    }

    if (!foundRoom) {
      return res.status(404).json({ error: "Selected room not found." });
    }

    const start = new Date(`${checkInDate}T00:00:00`);
    const end = new Date(`${checkOutDate}T00:00:00`);
    const nights = Math.round((end - start) / (1000 * 60 * 60 * 24));
    if (!Number.isFinite(nights) || nights < 1) {
      return res.status(400).json({ error: "Check-out date must be at least 1 night after check-in." });
    }

    if (numGuests > foundRoom.maxGuests * numRooms) {
      return res.status(400).json({
        error: `Selected configuration supports up to ${foundRoom.maxGuests * numRooms} guests.`
      });
    }

    if (!customerName || customerName.trim().length < 2) {
      return res.status(400).json({ error: "Guest full name is required." });
    }
    if (!customerEmail || !customerEmail.includes("@")) {
      return res.status(400).json({ error: "Valid guest email is required." });
    }

    const subtotal = foundRoom.pricePerNight * nights * numRooms;
    const taxAmount = Math.round(subtotal * 0.12 * 100) / 100;
    const totalPrice = Math.round((subtotal + taxAmount) * 100) / 100;
    const suffix = Math.random().toString(36).substring(2, 8).toUpperCase();

    const paymentStatus = paymentMethod === "CASH_ON_ARRIVAL" ? "PENDING" : "PAID";
    const booking = {
      id: Date.now(),
      bookingCode: `SE-${new Date().getFullYear()}-${suffix}`,
      hotelId: foundHotel.id,
      hotelName: foundHotel.name,
      city: foundHotel.city,
      roomId: foundRoom.id,
      roomType: foundRoom.roomType,
      roomNumber: foundRoom.roomNumber,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: (customerPhone || "").trim(),
      checkInDate,
      checkOutDate,
      numNights: nights,
      numGuests: Number(numGuests),
      numRooms: Number(numRooms),
      pricePerNight: foundRoom.pricePerNight,
      taxAmount,
      totalPrice,
      specialRequests: (specialRequests || "").trim(),
      status: "CONFIRMED",
      paymentMethod,
      paymentStatus,
      transactionId: `${paymentMethod === "CASH_ON_ARRIVAL" ? "COA" : "SIM"}-${suffix}`,
      createdAt: new Date().toISOString()
    };

    return res.status(201).json({ booking });
  } catch (err) {
    return res.status(400).json({ error: "Invalid booking payload." });
  }
};
