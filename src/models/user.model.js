const db = require('../config/db.config');


/////////////////////////// Common /////////////////////////

const getCountries = async () => {
  const [rows] = await db.query(`SELECT * FROM countries`, []);
  return rows;
};


const getProfessions = async () => {
  const [rows] = await db.query(`SELECT name,id FROM professions where status=?`, ['active']);
  return rows;
};

const getRegistrationTypes = async () => {
  const [rows] = await db.query(`SELECT name FROM registration_types where status=?`, ['active']);
  return rows;
};


////////////////////////////////////// users ///////////////////

const createUser = async (userData) => {
  const {
    unique_id,
    email,
    password,
    auth_type,
    referred_by,
    name,
    surname,
    contact_number,
    gender,
    age,
    country_id,
    profession_id
  } = userData;

  const baseFields = [
    unique_id,
    email,
    password,
    auth_type,
    referred_by || null,
    name,
    surname,
    contact_number,
    gender,
    age,
    country_id,
    profession_id || null
  ];

  const query = auth_type !== 'email'
    ? `INSERT INTO users (
        unique_id, email, password, auth_type, referred_by, name, surname,
        contact_number, gender, age, country_id,profession_id, email_verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    : `INSERT INTO users (
        unique_id, email, password, auth_type, referred_by, name, surname,
        contact_number, gender, age, country_id,profession_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  const values = auth_type !== 'email' ? [...baseFields, 1] : baseFields;

  const [result] = await db.execute(query, values);
  return result.insertId;
};


const findUserByEmail = async (email) => {
  const [rows] = await db.execute('SELECT * FROM users WHERE email = ? and self_removed=0 and is_blocked=0', [email]);
  return rows[0];
};
const findUserByUniqueId = async (id) => {
  const [rows] = await db.execute('SELECT * FROM users WHERE unique_id = ? and self_removed=0 and is_blocked=0', [id]);
  return rows[0];
};


const findUserByContactNumber = async (contactNumber) => {
  const [rows] = await db.execute('SELECT * FROM users WHERE contact_number = ?', [contactNumber]);
  return rows[0];
};
const findUserByContactNumberAndCountryId = async (contactNumber,countryId) => {
  const [rows] = await db.execute('SELECT * FROM users WHERE contact_number = ? and country_id-?', [contactNumber,countryId]);
  return rows[0];
};

const markEmailVerified = async (userId) => {
  const query = `UPDATE users 
                 SET email_verified = 1, updated_at = CURRENT_TIMESTAMP 
                 WHERE unique_id = ?`;
  await db.query(query, [userId]);
};



const insertUserActions = async (userId, actionType) => {
  console.log(userId)
  const query = 'INSERT INTO user_actions (user_id, type, datetime) VALUES (?, ?, ?)';
  const currentTimestamp = new Date();
  await db.query(query, [userId, actionType, currentTimestamp]);
};

// This function fetches the last action for a specific user and action type
const findLastUserAction = async (userId, actionType) => {
  const query = 'SELECT * FROM user_actions WHERE user_id = ? AND type = ? ORDER BY datetime DESC LIMIT 1';
  const result = await db.query(query, [userId, actionType]);
  return result[0]; // return the most recent action
};


////////////////////////////////// Profile //////////////////////////////


const getUserByUniqueId = async (unique_id) => {
  const [rows] = await db.query(
    `SELECT unique_id, email, auth_type, name, surname, contact_number, gender, age, country_id, email_verified, status, created_at, updated_at 
     FROM users WHERE unique_id = ? AND is_blocked = 0 AND self_removed = 0`,
    [unique_id]
  );
  return rows[0];
};

const getUserWithPassword = async (unique_id) => {
  const [rows] = await db.query(`SELECT id, password FROM users WHERE unique_id = ?`, [unique_id]);
  return rows[0];
};

const updateUser = async (unique_id, data) => {
  const fields = Object.keys(data).map((key) => `${key} = ?`).join(", ");
  const values = Object.values(data);

  return db.query(`UPDATE users SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE unique_id = ?`, [
    ...values,
    unique_id,
  ]);
};

const getCountryById = async (id) => {
  const [rows] = await db.query(`SELECT * FROM countries WHERE id = ?`, [id]);
  return rows[0];
};


  const findWaitlistUserByEmail = async (email) => {
  const [rows] = await db.query(`SELECT * FROM waitlist WHERE email = ?`, [email]);
  return rows;
};


const createWaitlistUser = async (email, phone, ageRange, country, accountType,name) => {
  const [result] = await db.query(
    `INSERT INTO waitlist (email, phone, age_range, country, account_type,name) VALUES (?, ?, ?, ?, ?,?)`,
    [email, phone, ageRange, country, accountType,name]
  );
  return result; // or return result.insertId if you just want the inserted ID
};


module.exports = {
  findWaitlistUserByEmail,
  createWaitlistUser,
  getCountries,
  getProfessions,
  getRegistrationTypes,
  /////////////////
  createUser,
  findUserByEmail,
  markEmailVerified,
  findUserByUniqueId,
  findUserByContactNumber,
  insertUserActions,
  findLastUserAction,
  findUserByContactNumberAndCountryId,
  ///////////////////
  getUserByUniqueId,
  getUserWithPassword,
  updateUser,
  getCountryById

};
