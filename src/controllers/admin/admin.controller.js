// /src/controllers/admin.controller.js
const adminService = require('../../services/admin/admin.service');
const sendResponse = require("../../middlewares/sendResponse")

exports.login = async (req, res, next) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            sendResponse(res, false, 400, 'All fields are required', null);
        }

        const result = await adminService.login(req.body)
        sendResponse(res, result.success, result.code, result.message, result.data);

    } catch (err) {
        console.log(err)
        next(err)
    }
}



// Create a new admin
exports.createAdmin = async (req, res, next) => {
    const { username, password, email, role_id } = req.body;

    if (!username || !password || !email || !role_id) {
        sendResponse(res, false, 400, 'All fields are required', null);
    }

    try {
        const result = await adminService.createAdmin(username, password, email, role_id);
        sendResponse(res, result.success, result.code, result.message, result.data);

    } catch (error) {
        next(error)
    }
};

// Get list of admins
exports.getAdmins = async (req, res, next) => {
    try {
        const result = await adminService.getAdmins();
        console.log(result)
        sendResponse(res, result.success, result.code, result.message, result.data);
    } catch (error) {
next(error)
    }
};

// Update admin
exports.updateAdmin = async (req, res, next) => {
    const { id } = req.params;
    const { username, password, email, role_id } = req.body;

    if (!username || !password || !email || !role_id) {
        sendResponse(res, false, 400, 'All fields are required', null);

    }

    try {
        const result = await adminService.updateAdmin(id, username, password, email, role_id);
        sendResponse(res, result.success, result.code, result.message, result.data);
    } catch (error) {
next(error)
    }
};

// Delete admin
exports.deleteAdmin = async (req, res, next) => {
    const { id } = req.params;

    try {
        const result = await adminService.deleteAdmin(id);
        sendResponse(res, result.success, result.code, result.message, result.data);
    } catch (error) {
next(error)
    }
};


exports.getAdmin = async (req, res, next) => {
    try {
        const result = await adminService.getAdmin(req.params.id);
        sendResponse(res, result.success, result.code, result.message, result.data);
    } catch (error) {
next(error)
    }
};