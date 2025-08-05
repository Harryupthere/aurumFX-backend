const bcrypt = require('bcrypt');
const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const sendMail = require('../utils/sendMail'); // nodemailer logic
const config = require("../config/config")
const messages = require('../utils/messages');

const { generateUniqueId, isValidEmail, isValidPhone, isStrongPassword, calculateTimeDifference } = require('../utils/helpers');

exports.getCountries = async () => {
  try {
    const result = await userModel.getCountries();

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
    const result = await userModel.getProfessions();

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

exports.registerUser = async (data) => {
  const {
    email,
    password,
    confirm_password,
    name,
    surname,
    contact_number,
    gender,
    age,
    country_id,
    profession_id,
    referred_by,
    auth_type = 'email',
  } = data;

  // Basic checks
  if (!email || !isValidEmail(email)) {
    return { code: 400, success: false, message: 'Invalid or missing email', data: null };
  }

  const getRegistrationTypes = await userModel.getRegistrationTypes() // here I am getting like that [ { name: 'email' }, { name: 'google' }, { name: 'apple' } ]
  const registrationTypeNames = getRegistrationTypes.map(type => type.name);
  if (!auth_type || !registrationTypeNames.includes(auth_type)) {
    return { code: 400, success: false, message: 'Invalid authentication type', data: null };
  }

  if (auth_type === 'email') {
    if (!password || !confirm_password) {
      return { code: 400, success: false, message: 'Password and Confirm Password are required', data: null };
    }
    if (password !== confirm_password) {
      return { code: 400, success: false, message: 'Password and Confirm Password do not match', data: null };
    }
    if (!isStrongPassword(password)) {
      return { code: 400, success: false, message: 'Password is not strong enough', data: null };
    }
  }

  if (contact_number && !isValidPhone(contact_number)) {
    return { code: 400, success: false, message: 'Invalid phone number format', data: null };
  }

  const existingUser = await userModel.findUserByEmail(email);
  if (existingUser) {
    return { code: 400, success: false, message: 'Email already registered', data: null };
  }

  if (contact_number) {
    const existingContactUser = await userModel.findUserByContactNumberAndCountryId(contact_number, country_id);
    if (existingContactUser) {
      return { code: 400, success: false, message: 'Contact number already registered', data: null };

    }
  }

  let referredById = null;
  if (referred_by) {
    const referredUser = await userModel.findUserByUniqueId(referred_by);
    if (!referredUser || referredUser.status !== 'active' || !referredUser.email_verified) {
      return { code: 400, success: false, message: 'Referral code is invalid or inactive', data: null };
    }
    referredById = referredUser.id;
  }

  if (typeof country_id !== 'number' || isNaN(country_id)) {
    return { code: 400, success: false, message: 'Invalid country', data: null };
  }

  if (typeof profession_id !== 'number' || isNaN(profession_id)) {
    return { code: 400, success: false, message: 'Invalid profession', data: null };
  }

  const hashedPassword = password ? await bcrypt.hash(password, 10) : null;
  const unique_id = generateUniqueId();

  const userId = await userModel.createUser({
    unique_id,
    email,
    password: hashedPassword,
    auth_type,
    referred_by: referredById,
    name,
    surname,
    contact_number,
    gender,
    age,
    country_id,
    profession_id
  });

  if (auth_type === 'email') {
    // const emailToken = jwt.sign(
    //   { unique_id, email },
    //   process.env.EMAIL_SECRET,
    //   { expiresIn: '24h' }
    // );

    // const verifyLink = `${config.frontendUrl}/verify-email?token=${emailToken}`;
    // await sendMail(email, 'Verify your email', `Click to verify: ${verifyLink}`);
  }

  // Generate JWT token for the user (valid for all types)
  const uniqueId = unique_id
  const jwtToken = jwt.sign(
    { uniqueId:unique_id, email },
    process.env.JWT_SECRET,
    { expiresIn: '1h' } // you can adjust the expiration time as needed
  );

  console.log(jwtToken, "///jwtToken")

  return {
    code: 201,
    success: true,
    message: auth_type === 'email' ? 'User registered successfully. Please verify your email.' : 'User registered successfully.',
    data: { unique_id, success: true, email, token: auth_type !== 'email' ? jwtToken : null }, // Return the token in response
  };
};


exports.verifyEmail = async (userId) => {
  const user = await userModel.findUserByUniqueId(userId);
  if (!user) {
    return {
      code: 404,
      success: false,
      message: 'User not found',
      data: null,
    };
  }
  if (user.email_verified) {
    return {
      code: 404,
      success: false,
      message: 'User already verified',
      data: null,
    };
  }
  await userModel.markEmailVerified(userId);
  return { code: 200, success: true, message: "Email verification successful", data: userId };
};

exports.resendVerificationEmail = async (email) => {
  // Fetch user
  const user = await userModel.findUserByEmail(email);
  if (!user) {
    return {
      code: 404,
      success: false,
      message: 'User not found',
      data: null,
    };
  }
  if (!user.email_verified) {
    return {
      code: 404,
      success: false,
      message: 'Email is already verified. You can login or if you not able to remember the passsword you can click to forget password.',
      data: null,
    };
  }

  // Check if the user has already requested a verification email within the allowed time
  const actionType = 3; // Assuming action type ID for "Resend Verification Email" is 3 in the action_type table

  // Check for recent resend request in user_actions table
  const lastAction = await userModel.findLastUserAction(user.id, actionType);

  if (lastAction) {
    const isTimeOkay = calculateTimeDifference(lastAction.datetime, user.created_at);
    if (!isTimeOkay) {
      return {
        code: 400,
        success: false,
        message: 'You can only request a verification email every 10 minutes.',
        data: null,
      };
    }
  }

  // Resend verification logic (e.g., send email, etc.)


  if (auth_type === 'email') {
    // const emailToken = jwt.sign(
    //   { unique_id, email },
    //   process.env.EMAIL_SECRET,
    //   { expiresIn: '24h' }
    // );

    // const verifyLink = `${config.frontendUrl}/verify-email?token=${emailToken}`;
    // await sendMail(email, 'Verify your email', `Click to verify: ${verifyLink}`);
  }
  await userModel.insertUserActions(user.id, actionType);

  return {
    code: 200,
    success: true,
    message: 'Verification email resent successfully.',
    data: null,
  };
};

exports.forgotPassword = async (email) => {
  // Validation: Check if the email is provided and valid
  if (!email || !isValidEmail(email)) {
    return {
      code: 400,
      success: false,
      message: 'Invalid or missing email',
      data: null,
    };
  }

  // Fetch user from the database
  const user = await userModel.findUserByEmail(email);
  if (!user) {
    return {
      code: 404,
      success: false,
      message: 'User not found',
      data: null,
    };
  }

  // Ensure email is verified
  if (!user.email_verified) {
    return {
      code: 403,
      success: false,
      message: 'Please verify your email before requesting a password reset.',
      data: null,
    };
  }

  // Check if there is a recent reset password request
  const actionType = 4; // Action type ID for "Reset Password Request Email"

  // Fetch the last reset password request action
  const lastAction = await userModel.findLastUserAction(user.id, actionType);

  if (lastAction.length > 0) {
    // Calculate time difference using created_at (if no last action found, check created_at)
    const isTimeOkay = calculateTimeDifference(user.created_at, lastAction ? lastAction.datetime : null);
    if (!isTimeOkay) {
      return {
        code: 400,
        success: false,
        message: 'You can only request a password reset email once every 10 minutes.',
        data: null,
      };
    }
  }

const uniqueId=user.unique_id;
  // Generate JWT token for the user (valid for all types)
  const jwtToken = jwt.sign(
    { uniqueId, email },
    process.env.JWT_SECRET,
    { expiresIn: '1h' } // you can adjust the expiration time as needed
  );

  // Here, generate the password reset link or token (e.g., JWT or random token)
  const resetToken = jwtToken; // Implement this function to generate a secure token
  console.log(resetToken)
  // Logic for sending the password reset email goes here
  // sendPasswordResetEmail(user.email, resetToken); // You can implement this function for sending the email

  // Insert "Reset Password Request Email" action into the user_actions table
  await userModel.insertUserActions(user.id, actionType);

  return {
    code: 200,
    success: true,
    message: 'Password reset request sent. Please check your email for further instructions.',
    data: null,
  };
};


// Reset Password API with Confirm Password
exports.resetPassword = async (data) => {
  const { resetToken, newPassword, confirmPassword } = data;

  // 1. Validate the reset token
  try {
    const decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
    const userId = decoded.uniqueId;  // This is the user ID embedded in the JWT

    // 2. Fetch the user from the database
    const user = await userModel.findUserByUniqueId(userId);
    if (!user) {
      return {
        code: 404,
        success: false,
        message: 'User not found',
        data: null,
      };
    }


    // 3. Check if the new password and confirm password match
    if (newPassword !== confirmPassword) {
      return {
        code: 400,
        success: false,
        message: 'Passwords do not match',
        data: null,
      };
    }

    // 4. Validate the new password
    if (!newPassword || !isStrongPassword(newPassword)) {
      return {
        code: 400,
        success: false,
        message: 'Password must be at least 8 characters long, include uppercase letters, numbers, and special characters.',
        data: null,
      };
    }

    // 5. Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 6. Update the password in the database
        await userModel.updateUser(userId, { password: hashedPassword });

    // 7. Log the action in user_actions table
    const actionType = 5;  // Assuming action type ID for "Password Change" is 5
    await userModel.insertUserActions(user.id, actionType);

    return {
      code: 200,
      success: true,
      message: 'Password reset successful',
      data: null,
    };

  } catch (error) {
    console.log(error)
    return {
      code: 400,
      success: false,
      message: 'Invalid or expired token',
      data: null,
    };
  }
};



exports.loginUser = async (data) => {
  const { email, password, auth_type = 'email' } = data;

  // Validation
  if (!email || !isValidEmail(email)) {
    return {
      code: 400,
      success: false,
      message: 'Invalid or missing email',
      data: null,
    };
  }

  if (!auth_type || !['email', 'google', 'apple'].includes(auth_type)) {
    return {
      code: 400,
      success: false,
      message: 'Invalid authentication type',
      data: null,
    };
  }

  // Fetch user
  const user = await userModel.findUserByEmail(email);
  if (!user) {
    return {
      code: 404,
      success: false,
      message: 'User not found',
      data: null,
    };
  }

  // Check email verification for email login
  if (auth_type === 'email') {
    if (!user.email_verified) {
      return {
        code: 403,
        success: false,
        message: 'Please verify your email before logging in.',
        data: null,
      };
    }

    // If user originally registered with social, block email/password login
    if (user.auth_type !== 'email' && user.password == null) {
      return {
        code: 400,
        success: false,
        message: `You registered using ${user.auth_type}. Please use ${user.auth_type} to log in. You can set a password from your profile if you want email login access.`,
        data: null,
      };
    }

    // Validate password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return {
        code: 401,
        success: false,
        message: 'Incorrect password',
        data: null,
      };
    }
  }

  // Check for social login type
  if (auth_type !== 'email') {
    // If user registered with email, allow social login only if email_verified
    if (user.auth_type === 'email') {
      if (!user.email_verified) {
        return {
          code: 403,
          success: false,
          message: 'Please verify your email before logging in.',
          data: null,
        };
      }
    }

    // If user originally registered with email and used social, it's fine
    // But if user registered with social and is trying to use another auth_type
    if (user.auth_type !== auth_type && user.auth_type !== 'email' && user.password == null) {
      return {
        code: 400,
        success: false,
        message: `You registered using ${user.auth_type}. Please use ${user.auth_type} to log in. You can set a password from your profile if you want email login access.`,
        data: null,
      };
    }
  }

  // Everything valid, generate token
  const token = jwt.sign(
    { unique_id: user.unique_id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  // Insert login action into the user_actions table
  const actionType = 1; // Assuming action type ID for "login" is 1 in the action_type table
  await userModel.insertUserActions(user.id, actionType);

  return {
    code: 200,
    success: true,
    message: 'Login successful',
    data: {
      unique_id: user.unique_id,
      email: user.email,
      token,
    },
  };
};


exports.waitlist = async (data) => {
  const {
    email,
    phone,
    ageRange,
    country,
    accountType,
    name
  } = data;

  // Basic checks
  if (!email || !isValidEmail(email)) {
    return { code: 400, success: false, message: 'Invalid or missing email', data: null };
  }

    if (!phone) {
    return { code: 400, success: false, message: 'Invalid or missing phone', data: null };
  }

  if (!country) {
    return { code: 400, success: false, message: 'Invalid country', data: null };
  }

    if (!ageRange) {
    return { code: 400, success: false, message: 'Invalid age', data: null };
  }

    if (!accountType) {
    return { code: 400, success: false, message: 'Invalid Account Size', data: null };
  }

      if (!name) {
    return { code: 400, success: false, message: 'Name is required', data: null };
  }
    const existingUser = await userModel.findWaitlistUserByEmail(email);
  if (existingUser.length>0) {
    return { code: 200, success: false, message: 'Email already in waitlist.', data: null };
  }

  const userId = await userModel.createWaitlistUser(
      email,
    phone,
    ageRange,
    country,
    accountType,
    name
  );


  return {
    code: 201,
    success: true,
    message: 'Congratulations ! Your Email has been registered in waitlist. ',
    data: null, // Return the token in response
  };
};