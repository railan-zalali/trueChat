import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        res.status(401);
        throw new Error('Not authorized, user not found');
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401);
      const message = error.message === 'jwt expired' ? 'Token expired' : 'Not authorized, token failed';
      res.json({ message: message }); // Send JSON response for error
    }
  }

  if (!token) {
    res.status(401);
    // throw new Error('Not authorized, no token'); // This might crash if not caught by error handler properly in async
    res.json({ message: 'Not authorized, no token' });
  }
};

export { protect };
