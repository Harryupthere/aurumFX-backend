const leaderboardServices = require('../../services/admin/leaderboard.service');
const sendResponse = require("../../middlewares/sendResponse");

// Get leaderboard entries (optionally by ID)
exports.getLeaderboard = async (req, res, next) => {
  try {
            const {admin_id} = req.admin
    const result = await leaderboardServices.getLeaderboard(req.query.id);
    sendResponse(res, result.success, result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};

// Add a new leaderboard entry
exports.addLeaderboard = async (req, res, next) => {
  try {
            const {admin_id} = req.admin
    const result = await leaderboardServices.addLeaderboard(req.body,admin_id);
    sendResponse(res, result.success, result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};

// Update an existing leaderboard entry
exports.updateLeaderboard = async (req, res, next) => {
  try {
            const {admin_id} = req.admin
const {id} = req.params;
req.body.id=id
    const result = await leaderboardServices.updateLeaderboard(req.body,admin_id);
    sendResponse(res, result.success, result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};

// Delete a leaderboard entry by ID
exports.deleteLeaderboard = async (req, res, next) => {
  try {
    const { id } = req.params;  // assuming ID comes in URL params
    const result = await leaderboardServices.deleteLeaderboard(Number(id));
    sendResponse(res, result.success, result.code, result.message, result.data);
  } catch (err) {
    next(err);
  }
};
