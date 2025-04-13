
const crypto = require("crypto");

exports.generateUniqueId = () => {
    return crypto.randomBytes(6).toString("hex"); // e.g., 'a1b2c3d4e5f6'
};

exports.isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };
  
  exports.isValidPhone = (number) => {
    return /^[0-9]{10,15}$/.test(number);
  };
  
  exports.isStrongPassword = (password) => {
    // At least 8 chars, with letters, numbers, and a special char
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&_])[A-Za-z\d@$!%*?#&_]{8,}$/.test(password);
  };
  

  exports.calculateTimeDifference = (createdAt, lastActionTime) => {
    const now = new Date();
    
    // Use createdAt if no lastActionTime exists (first time action)
    const actionTime = lastActionTime ? new Date(lastActionTime) : new Date(createdAt);
    
    const timeDifference = now - actionTime; // in milliseconds
    
    const timeLimit = 10 * 60 * 1000; // 5 minutes (or whatever time limit you want)
    
    return timeDifference < timeLimit;
  };
  
  