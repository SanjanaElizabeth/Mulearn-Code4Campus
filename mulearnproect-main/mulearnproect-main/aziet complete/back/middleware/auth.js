const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const auth = async (req, res, next) => {
  try {
    console.log('🔍 Auth middleware - Headers:', req.headers.authorization);
    
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ No valid Authorization header found');
      return res.status(401).json({
        success: false,
        message: 'No token provided, authorization denied'
      });
    }

    // Extract token
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    if (!token) {
      console.log('❌ No token found after Bearer');
      return res.status(401).json({
        success: false,
        message: 'No token provided, authorization denied'
      });
    }

    console.log('🔍 Token found:', token.substring(0, 20) + '...');

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('✅ Token decoded successfully:', decoded);
      
      // Check if admin exists and is active
      const admin = await Admin.findById(decoded.adminId).select('-password');
      
      if (!admin || !admin.isActive) {
        console.log('❌ Admin not found or inactive');
        return res.status(401).json({
          success: false,
          message: 'Token is not valid'
        });
      }

      console.log('✅ Admin authenticated:', admin.email);

      // Add admin info to request object
      req.admin = decoded;
      req.adminDoc = admin;
      
      next();
    } catch (tokenError) {
      console.error('❌ Token verification failed:', tokenError.message);
      
      if (tokenError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired'
        });
      }
      
      return res.status(401).json({
        success: false,
        message: 'Token is not valid'
      });
    }

  } catch (error) {
    console.error('❌ Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in authentication'
    });
  }
};

module.exports = auth;