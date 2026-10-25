const jwt = require('jsonwebtoken');

const verifyAdmin = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ message: "Access Denied! No token provided." });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET || "YOUR_SECRET_KEY");
    req.user = verified;
    
    // Role check for admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access Forbidden! Admins only." });
    }
    
    next();
  } catch (err) {
    res.status(400).json({ message: "Invalid Token" });
  }
};

module.exports = { verifyAdmin };