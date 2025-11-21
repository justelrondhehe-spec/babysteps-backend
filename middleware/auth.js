// middleware/auth.js

const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = function(req, res, next) {
  // 1. Get the token from the request header
  // Our front-end will send this in a header named 'x-auth-token'
  const token = req.header('x-auth-token');

  // 2. Check if no token is present
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  // 3. If there is a token, verify it
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 4. If valid, add the user's info to the request object
    req.user = decoded.user;
    
    // 5. Call 'next()' to pass the request to the actual route
    next();
  } catch (err) {
    // If token is not valid
    res.status(401).json({ msg: 'Token is not valid' });
  }
};