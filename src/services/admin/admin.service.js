// /src/services/admin.service.js
const adminModel = require('../../models/admin.model'); // Assuming you have a model for admins
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { generateUniqueId, isValidEmail, isValidPhone, isStrongPassword, calculateTimeDifference } = require('../../utils/helpers');

exports.login = async (data) => {
    const { username, password } = data;

    // Fetch the admin from the database based on username (or email)
    const admin = await adminModel.getAdminByUsername(username);
    if (!admin) {
        return {
            code: 401,
            success: false,
            message: "Invalid credentials",
            data: null
        };
    }
    // Validate password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
        return {
            code: 401,
            success: false,
            message: 'Incorrect password',
            data: null,
        };
    }

    // Generate JWT token
    const token = jwt.sign(
        { admin_id: admin.id, role_id: admin.role_id }, // Payload
        process.env.ADMIN_JWT_SECRET, // Secret key for signing the token
        { expiresIn: '1h' } // Expiration time
    );
    await adminModel.insertAdminActions(admin.id,1,'Admin login',null,null)

    return { code: 201, success: true, message: 'Login successful', data: token };
};




exports.createAdmin = async (username, password, email, role_id) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const unique_id=await generateUniqueId()
    const newAdmin = {
        username,
        password: hashedPassword,
        email,
        role_id,
        unique_id
    };
    let result=await adminModel.createAdmin(newAdmin)
    return { code: 200, success: true, message: 'Admin created successfully', data:null };

};

exports.getAdmins = async () => {
    const result=await adminModel.getAdmins(); // Assuming you have a method in the model
    return { code: 200, success: true, message: 'Admins', data:result };

};

exports.updateAdmin = async (id, username, password, email, role_id) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const updatedAdmin = {
        username,
        password: hashedPassword,
        email,
        role_id
    };
    await adminModel.updateAdmin(id, updatedAdmin); // Assuming you have a method in the model
    return { code: 200, success: true, message: 'Admin details updated successfully ', data:null };

};

exports.deleteAdmin = async (id) => {
    await adminModel.deleteAdmin(id); // Assuming you have a method in the model
    return { code: 200, success: true, message: 'Admin details updated successfully ', data:null };

};


exports.getAdmin = async (id) => {
    const adminDetails = await adminModel.getAdminDetailsById(id);
    const activityLogs = await adminModel.getAdminActivity(id);
  
    return { code: 200, success: true, message: 'Admin details updated successfully ', data: {
        ...adminDetails,
        activity_logs: activityLogs,
      } };

  };
  