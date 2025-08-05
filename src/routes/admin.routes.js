// /src/routes/admin.routes.js
const express = require('express');
const router = express.Router();
const { verifyAdminAuthToken } = require('../middlewares/auth.middleware');
const { createAdmin, getAdmins, updateAdmin, deleteAdmin,login,getAdmin } = require('../controllers/admin/admin.controller');
const {getRoles,getPermissions, getRolesAndPermissions,updatePermission,updateRole,createPermission,createRole} = require('../controllers/admin/roles.controller');
const {getLeaderboard,addLeaderboard,deleteLeaderboard,updateLeaderboard}=require('../controllers/admin/leaderboard.controller')
// Admin routes

router.post('/login', login); // Login
router.get('/get-admins', verifyAdminAuthToken, getAdmins); // Delete admin
router.post('/create-admin', verifyAdminAuthToken, createAdmin); // createAdmin
router.put('/update-admin/:id', verifyAdminAuthToken, updateAdmin); // Delete admin
router.delete('/delete-admin/:id', verifyAdminAuthToken, deleteAdmin); // Delete admin
router.get('/get-admin/:id', verifyAdminAuthToken, getAdmin); // Delete admin


// Roles
router.get('/role/get-roles', verifyAdminAuthToken, getRoles); // Super admin can create admins
router.get('/role/get-permissions', verifyAdminAuthToken, getPermissions); // Super admin can create admins
router.get('/role/get-roles-permissions', verifyAdminAuthToken, getRolesAndPermissions); // Super admin can create admins


router.post('/role/create-role', verifyAdminAuthToken, createRole); // Super admin can create admins
router.put('/role/update-role/:id', verifyAdminAuthToken, updateRole); // List admins
router.post('/role/create-permission', verifyAdminAuthToken, createPermission); // Update admin details
router.put('/role/update-permission/:id', verifyAdminAuthToken, updatePermission); // Delete admin

router.get('/leaderboard', verifyAdminAuthToken, getLeaderboard); //
router.put('/leaderboard/update/:id', verifyAdminAuthToken, updateLeaderboard); // 
router.post('/leaderboard/add', verifyAdminAuthToken, addLeaderboard); // 
router.get('/leaderboard/delete/:id', verifyAdminAuthToken, deleteLeaderboard); // 


module.exports = router;
