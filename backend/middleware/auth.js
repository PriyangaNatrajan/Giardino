const jwt = require('jsonwebtoken');
const User = require('../models/User');
const JWT_SECRET = process.env.JWT_SECRET;

module.exports = async function(req, res, next){
  try {
    const header = req.headers.authorization;
    if(!header) return res.status(401).json({ error: 'Authorization required' });
    const token = header.split(' ')[1];
    if(!token) return res.status(401).json({ error: 'Invalid token' });

    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.id).select('-passwordHash');
    if(!user) return res.status(401).json({ error: 'Invalid token' });

    req.user = user;
    next();
  } catch(err) {
    console.error(err);
    res.status(401).json({ error: 'Unauthorized' });
  }
};
