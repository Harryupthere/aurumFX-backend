const express = require('express');
const router = express.Router();

const userRoutes = require('./user.routes');
const profileRoutes = require('./profile.routes');
const adminRoutes = require('./admin.routes');

//router.use('/users', userRoutes);
//router.use('/profile', profileRoutes);
router.use('/admin', adminRoutes);


module.exports = router;