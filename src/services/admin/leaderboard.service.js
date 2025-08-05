const leaderboardModel = require('../../models/admin.model');

// Helper: Basic validation
const isValidString = (val) => typeof val === 'string' && val.trim() !== '';
const isValidNumber = (val) => typeof val === 'number' && !isNaN(val);

// ✅ Get All Leaderboard Records
exports.getLeaderboard = async (id) => {
    const data = await leaderboardModel.getLeaderboard(id);
    return { code: 200, success: true, message: 'Leaderboard List', data };
};

// ✅ Add Leaderboard Entry
exports.addLeaderboard = async (body,created_by) => {
    const { name, account_balance, growth_percentage, platform } = body;

    // Validation
    if (!isValidString(name)) return { code: 400, success: false, message: 'Invalid name' };
    if (!isValidString(growth_percentage)) return { code: 400, success: false, message: 'Invalid growth percentage' };
    if (!isValidString(platform)) return { code: 400, success: false, message: 'Invalid platform' };

    const data = await leaderboardModel.addLeaderboard({ name, account_balance, growth_percentage, platform, created_by });
    return { code: 201, success: true, message: 'Leaderboard entry added', data };
};

// ✅ Update Leaderboard Entry
exports.updateLeaderboard = async (body,updated_by) => {
    const {  name, account_balance, growth_percentage, platform,id } = body;

    // Validation
    if (!isValidString(name)) return { code: 400, success: false, message: 'Invalid name' };
    if (!isValidString(growth_percentage)) return { code: 400, success: false, message: 'Invalid growth percentage' };
    if (!isValidString(platform)) return { code: 400, success: false, message: 'Invalid platform' };

    const data = await leaderboardModel.updateLeaderboard({ id, name, account_balance, growth_percentage, platform, updated_by });
    return { code: 200, success: true, message: 'Leaderboard entry updated', data };
};

// ✅ Delete Leaderboard Entry
exports.deleteLeaderboard = async (id) => {
    if (!isValidNumber(id)) return { code: 400, success: false, message: 'Invalid ID' };

    const data = await leaderboardModel.deleteLeaderboard(id);
    return { code: 200, success: true, message: 'Leaderboard entry deleted', data };
};
