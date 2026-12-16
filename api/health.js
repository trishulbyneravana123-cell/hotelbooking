module.exports = (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "stayease-hotel-booking",
    platform: "vercel-serverless",
    timestamp: new Date().toISOString()
  });
};
