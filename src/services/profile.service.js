const profileModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const { isStrongPassword,isValidPhone } = require("../utils/helpers");

exports.getCountries = async () => {
    try {
        const result = await profileModel.getCountries();
        
        return {
            code: 200,
            success: true,
            message: "Countries",
            data: result
        };
    } catch (err) {
        return { code: 500, success: false, message: `${err}`, data: null }
    }
};

exports.getProfessions = async () => {
  try {
    const result = await profileModel.getProfessions();

    return {
      code: 200,
      success: true,
      message: "Professions",
      data: result
    };
  } catch (err) {
    return { code: 500, success: false, message: `${err}`, data: null }
  }
};

exports.getProfile = async (userId) => {
    try {
        const user = await profileModel.getUserByUniqueId(userId);
        if (!user)
            return {
                code: 404,
                success: false,
                message: "User not found",
                data: user
            };

        return {
            code: 200,
            success: true,
            message: "User Details",
            data: user
        };
    } catch (err) {
        return { code: 500, success: false, message: `${err}`, data: null }
    }
};


exports.updateProfile = async (userId, data) => {
    const allowedFields = ["name", "surname", "contact_number", "gender", "age", "country_id","profession_id"];
    const updateData = {};

    allowedFields.forEach((field) => {
        if (data[field] !== undefined) updateData[field] = data[field];
    });

    if (Object.keys(updateData).length === 0) {
        return {
            code: 400,
            success: false,
            message: "No valid fields to update",
            data: null,
        };
    }

    if (updateData.gender && !["male", "female", "other"].includes(updateData.gender)) {
        return {
            code: 400,
            success: false,
            message: "Invalid gender value",
            data: null,
        };
    }

    if (updateData.age && isNaN(updateData.age)) {
        return {
            code: 400,
            success: false,
            message: "Age must be a number",
            data: null,
        };
    }

    if (updateData.contact_number && !isValidPhone(updateData.contact_number)) {
        return {
            code: 400,
            success: false,
            message: "Contact number must be valid",
            data: null,
        };
    }

    if (updateData.country_id && isNaN(updateData.country_id)) {
        return {
            code: 400,
            success: false,
            message: "Country must be valid",
            data: null,
        };
    }

    if (updateData.country_id) {
        const result = await profileModel.getCountryById(updateData.country_id);

        if (!result) {
            return {
                code: 400,
                success: false,
                message: "Selected country must be valid",
                data: null,
            };
        }
    }




    try {
        await profileModel.updateUser(userId, updateData);
        return {
            code: 200,
            success: true,
            message: "Profile updated successfully",
            data: null,
        };
    } catch (err) {
        return {
            code: 500,
            success: false,
            message: `${err}`,
            data: null,
        };
    }
};

exports.changePassword = async (userId, data) => {
    const { current_password, new_password, confirm_password } = data;

    if (!current_password || !new_password || !confirm_password) {
        return {
            code: 400,
            success: false,
            message: "All fields are required",
            data: null,
        };
    }

    if (new_password !== confirm_password) {
        return {
            code: 400,
            success: false,
            message: "Passwords do not match",
            data: null,
        };
    }

    if (!isStrongPassword(new_password)) {
        return {
            code: 400,
            success: false,
            message: "Password is not strong enough",
            data: null,
        };
    }

    try {
        const user = await profileModel.getUserWithPassword(userId);
        if (!user) {
            return {
                code: 404,
                success: false,
                message: "User not found",
                data: null,
            };
        }

        const match = await bcrypt.compare(current_password, user.password);
        if (!match) {
            return {
                code: 400,
                success: false,
                message: "Current password is incorrect",
                data: null,
            };
        }

        const hashed = await bcrypt.hash(new_password, 10);
        await profileModel.updateUser(userId, { password: hashed });

        await profileModel.insertUserActions(user.id, "Password Change");

        return {
            code: 200,
            success: true,
            message: "Password changed successfully",
            data: null,
        };
    } catch (err) {
        return {
            code: 500,
            success: false,
            message: `${err}`,
            data: null,
        };
    }
};
