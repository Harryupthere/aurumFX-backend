// /src/models/admin.model.js
const db = require('../config/db.config'); // Database connection

exports.getAdminByUsername = async (username) => {
  const query = 'SELECT * FROM admins where username=?';
  const [result] = await db.query(query, [username]);
  return result[0];
};


exports.getRoles = async (status) => {
  const query = !status
    ? 'SELECT * FROM admin_roles'
    : 'SELECT * FROM admin_roles WHERE status = ?';

  const [roles] = await db.query(query, status ? [status] : []);

  // If no roles, return early
  if (!roles.length) return [];

  // Get all role IDs
  const roleIds = roles.map(role => role.id);

  // Fetch all permissions linked to these roles in one go
  const permissionsQuery = `
      SELECT 
        arp.role_id,
        ap.id AS permission_id,
        ap.name,
        ap.module
      FROM admin_role_permissions arp
      JOIN admin_permissions ap ON arp.permission_id = ap.id
      WHERE arp.role_id IN (?)
    `;

  const [permissions] = await db.query(permissionsQuery, [roleIds]);

  // Group permissions by role_id
  const permissionsMap = {};
  permissions.forEach(p => {
    if (!permissionsMap[p.role_id]) permissionsMap[p.role_id] = [];
    permissionsMap[p.role_id].push({
      id: p.permission_id,
      name: p.name,
      module: p.module,
    });
  });

  // Attach permissions to each role
  const rolesWithPermissions = roles.map(role => ({
    ...role,
    permissions: permissionsMap[role.id] || [],
  }));

  return rolesWithPermissions;
};


exports.updateRole = async (name, description, status, id) => {
  const query = 'update admin_roles set name=?,description=?,status=? where id=?';
  const [result] = await db.query(query, [name, description, status, id]);
  return result;
};
exports.getPermissionsByRoleId = async (roleId) => {
  const [rows] = await db.query(`SELECT permission_id FROM admin_role_permissions WHERE role_id = ?`, [roleId]);
  return rows;
};

exports.addPermissionsToRole = async (roleId, permissionIds) => {
  const values = permissionIds.map(pid => [roleId, pid]);
  await db.query(`INSERT INTO admin_role_permissions (role_id, permission_id) VALUES ?`, [values]);
};

exports.removePermissionsFromRole = async (roleId, permissionIds) => {
  const placeholders = permissionIds.map(() => '?').join(',');
  await db.query(`DELETE FROM admin_role_permissions WHERE role_id = ? AND permission_id IN (${placeholders})`, [roleId, ...permissionIds]);
};


exports.getPermissionsByIds = async (ids) => {
  const placeholders = ids.map(() => '?').join(',');
  const [rows] = await db.query(`SELECT id FROM admin_permissions WHERE status='active' and id IN (${placeholders})`, ids);
  return rows;
};


exports.createRole = async (name, description) => {
  const query = 'insert into admin_roles (name,description) values (?,?)';
  const [result] = await db.query(query, [name, description]);
  return result;
};

exports.assignPermissionsToRole = async (roleId, permissionIds) => {
  const values = permissionIds.map(pid => [roleId, pid]);
  await db.query(`INSERT INTO admin_role_permissions (role_id, permission_id) VALUES ?`, [values]);
};


exports.getPermissions = async (status) => {
  const query = !status ? 'SELECT * FROM admin_permissions' : 'SELECT * FROM admin_permissions where status=?';
  const [result] = await db.query(query, [status]);
  return result;
};
exports.getPermissionByName = async (name) => {
  const [rows] = await db.query(`SELECT * FROM admin_permissions WHERE name = ?`, [name]);
  return rows[0];
};

exports.createPermission = async (name, module, status) => {
  await db.query(
    `INSERT INTO admin_permissions (name, module, status) VALUES (?, ?, ?)`,
    [name, module, status]
  );
};

exports.getPermissionById = async (id) => {
  const [rows] = await db.query(`SELECT * FROM admin_permissions WHERE id = ?`, [id]);
  return rows[0];
};

exports.updatePermission = async (id, name, module, status) => {
  await db.query(
    `UPDATE admin_permissions SET name = ?, module = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [name, module, status, id]
  );
};


exports.getRolesAndPermissions = async () => {
  const query = 'SELECT * FROM admin_role_permissions';
  const [result] = await db.query(query, []);
  return result;
};


exports.createAdmin = async (adminData) => {
  const query = 'INSERT INTO admins (username,unique_id, password, email, role_id) VALUES (?,?, ?, ?, ?)';
  const [result] = await db.query(query, [adminData.username, adminData.unique_id, adminData.password, adminData.email, adminData.role_id]);
  return result;
};

exports.getAdmins = async () => {
  // 1. Fetch admins with their roles
  const adminsQuery = `
    SELECT 
      a.id,
      a.unique_id,
      a.username,
      a.email,
      a.role_id,
      a.is_active,
      a.created_at,
      a.updated_at,
      r.name AS role_name,
      r.description AS role_description
    FROM admins a
    JOIN admin_roles r ON a.role_id = r.id
  `;
  const [admins] = await db.query(adminsQuery);

  if (!admins.length) return [];

  // 2. Extract role IDs
  const roleIds = admins.map(admin => admin.role_id);

  // 3. Fetch permissions for all role_ids
  const permissionsQuery = `
    SELECT 
      arp.role_id,
      ap.id AS permission_id,
      ap.name,
      ap.module
    FROM admin_role_permissions arp
    JOIN admin_permissions ap ON arp.permission_id = ap.id
    WHERE arp.role_id IN (?)
  `;
  const [permissions] = await db.query(permissionsQuery, [roleIds]);

  // 4. Group permissions by role_id
  const permissionMap = {};
  permissions.forEach(p => {
    if (!permissionMap[p.role_id]) permissionMap[p.role_id] = [];
    permissionMap[p.role_id].push({
      id: p.permission_id,
      name: p.name,
      module: p.module,
    });
  });

  // 5. Attach role info and permissions to each admin
  const finalAdmins = admins.map(admin => ({
    ...admin,
    role: {
      id: admin.role_id,
      name: admin.role_name,
      description: admin.role_description,
      permissions: permissionMap[admin.role_id] || []
    }
  }));

  return finalAdmins;
};


exports.updateAdmin = async (id, adminData) => {
  const query = 'UPDATE admins SET username = ?, password = ?, email = ?, role_id = ? WHERE id = ?';
  const [result] = await db.query(query, [adminData.username, adminData.password, adminData.email, adminData.role_id, id]);
  return result;
};

exports.deleteAdmin = async (id) => {
  const query = 'DELETE FROM admins WHERE id = ?';
  const [result] = await db.query(query, [id]);
  return result;
};

exports.getAdminDetailsById = async (id) => {
  const adminQuery = `
      SELECT 
        a.id,
        a.unique_id,
        a.username,
        a.email,
        a.role_id,
        a.is_active,
        a.created_at,
        a.updated_at,
        r.name AS role_name,
        r.description AS role_description,
        r.status AS role_status
      FROM admins a
      JOIN admin_roles r ON a.role_id = r.id
      WHERE a.id = ?
    `;

  const [adminResult] = await db.query(adminQuery, [id]);
  if (adminResult.length === 0) return null;

  const admin = adminResult[0];

  // Fetch permissions linked to this role
  const permissionQuery = `
      SELECT p.id, p.name, p.module, p.status
      FROM admin_role_permissions rp
      JOIN admin_permissions p ON rp.permission_id = p.id
      WHERE rp.role_id = ?
    `;
  const [permissions] = await db.query(permissionQuery, [admin.role_id]);

  admin.permissions = permissions;
  return admin;
};


exports.getAdminActivity = async (admin_id) => {
  const activityQuery = `
      SELECT 
        a.id,
        a.admin_id,
        t.name AS action_type,
        a.description,
        a.target_table,
        a.target_id,
        a.datetime
      FROM admin_actions a
      JOIN admin_action_types t ON a.action_type = t.id
      WHERE a.admin_id = 1
      ORDER BY a.datetime DESC
    `;
  const [activityLogs] = await db.query(activityQuery, [admin_id]);
  return activityLogs;
};

exports.insertAdminActions = async (id, type, description, target_table, target_id) => {
  const activityQuery = `
      insert into admin_actions (admin_id,action_type,description,target_table,target_id) values(?,?,?,?,?)
    `;
  const [activityLogs] = await db.query(activityQuery, [id, type, description, target_table, target_id]);
  return activityLogs;
};


exports.addLeaderboard = async ({ name, account_balance, growth_percentage, platform, created_by }) => {
  const query = `INSERT INTO leaderboard (name, account_balance, growth_percentage, platform, created_by) VALUES (?, ?, ?, ?, ?)`;
  const [rows] = await db.query(query, [name, account_balance, growth_percentage, platform, created_by]);
  return rows;
};

exports.updateLeaderboard = async ({ id, name, account_balance, growth_percentage, platform, updated_by }) => {
  const query = `UPDATE leaderboard SET   name = ?,   account_balance = ?,   growth_percentage = ?,   platform = ?,   updated_at = CURRENT_TIMESTAMP,   updated_by = ? WHERE id = ?`;
  const [rows] = await db.query(query, [name, account_balance, growth_percentage, platform, updated_by, id]);
  return rows;
};


exports.deleteLeaderboard = async (id) => {
  const query = `DELETE FROM leaderboard WHERE id = ?`;
  const [rows] = await db.query(query, [id]);
  return rows;
};



exports.getLeaderboard = async (id=null) => {
  const query = `select * FROM leaderboard`;
  if(id){
    query+=` where id=?`
  }
  const [rows] = await db.query(query, id?[id]:[]);
  return rows;
};