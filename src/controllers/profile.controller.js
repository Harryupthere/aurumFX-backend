const profileService = require("../services/profile.service");
const sendResponse = require("../middlewares/sendResponse")


exports.getCountries = async (req, res, next) => {
    try {
        const result = await profileService.getCountries();
        sendResponse(res, result.success,result.code, result.message, result.data);
      } catch (err) {
        next(err);
      }
};
exports.getProfessions = async (req, res, next) => {
  try {
      const result = await profileService.getProfessions();
      sendResponse(res, result.success,result.code, result.message, result.data);
    } catch (err) {
      next(err);
    }
};

exports.getProfile = async (req, res, next) => {
    try {
        const result = await profileService.getProfile(req.user.unique_id);
        sendResponse(res, result.success,result.code, result.message, result.data);
      } catch (err) {
        next(err);
      }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const data = req.body;

    // Attach filename from multer if file exists
    if (req.file) {
      data.profile_picture = req.file.filename;
    }
    const result = await profileService.updateProfile(req.user.unique_id, data);
    sendResponse(res, result.success,result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const result = await profileService.changePassword(req.user.unique_id, req.body);
    sendResponse(res, result.success,result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};
