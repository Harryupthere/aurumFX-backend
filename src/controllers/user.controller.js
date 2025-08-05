const userService = require('../services/user.service');
const sendResponse = require('../middlewares/sendResponse');
const messages = require('../utils/messages');
const jwt = require('jsonwebtoken');

exports.getCountries = async (req, res, next) => {
  try {
    const result = await userService.getCountries();
    sendResponse(res, result.success,result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};

exports.getProfessions = async (req, res, next) => {
  try {
    const result = await userService.getProfessions();
    sendResponse(res, result.success,result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};

exports.register = async (req, res, next) => {
  try {
    const result = await userService.registerUser(req.body);
    sendResponse(res, result.success,result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};

exports.verifyEmail = async (req, res, next) => {
  const { token } = req.query;

  try {
    const decoded = jwt.verify(token, process.env.EMAIL_SECRET);
    const result = await userService.verifyEmail(decoded.unique_id);
    sendResponse(res, result.success,result.code, result.message, result.data);

  } catch (err) {
    next(err);
  }
};

exports.resendVerificationEmail = async (req, res, next) => {
  try {
    const result = await userService.resendVerificationEmail(req.body.email);
    sendResponse(res, result.success,result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const result = await userService.forgotPassword(req.body.email);
    sendResponse(res, result.success,result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const result = await userService.resetPassword(req.body);
    sendResponse(res, result.success,result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const result = await userService.loginUser(req.body);
    sendResponse(res, result.success,result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};


exports.waitlist = async (req, res, next) => {
  try {
    const result = await userService.waitlist(req.body);
    sendResponse(res, result.success,result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};