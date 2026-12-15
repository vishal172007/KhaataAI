const jwt = require("jsonwebtoken");
const Employer = require("../models/Employer");

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorised, no token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.employer = await Employer.findById(decoded.id).select("-password");
    if (!req.employer) {
      return res.status(401).json({ message: "Not authorised, employer not found" });
    }
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorised, token invalid" });
  }
};

module.exports = { protect };
