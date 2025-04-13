// /src/services/admin.service.js
const adminModel = require('../../models/admin.model'); // Assuming you have a model for admins
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.getRoles = async (status) => {
    const data = await adminModel.getRoles(status);
    return { code: 200, success: true, message: 'Roles', data };
};

exports.updateRole = async (name, description, status, id, permissionIds) => {
    // Step 1: Update role info
    await adminModel.updateRole(name, description, status, id);

    // Step 2: Get current permissions from DB
    const currentPermissions = await adminModel.getPermissionsByRoleId(id);
    const currentPermissionIds = currentPermissions.map(p => p.permission_id);

    // Step 3: Identify permissions to add and remove
    const toAdd = permissionIds.filter(pid => !currentPermissionIds.includes(pid));
    const toRemove = currentPermissionIds.filter(pid => !permissionIds.includes(pid));

    // Step 4: Perform DB operations
    if (toAdd.length > 0) {
        await adminModel.addPermissionsToRole(id, toAdd);
    }

    if (toRemove.length > 0) {
        await adminModel.removePermissionsFromRole(id, toRemove);
    }

    return {
        code: 200,
        success: true,
        message: 'Role updated successfully',
        data: null
    };
};


exports.createRole = async (name, description, permissionIds) => {
    // Step 1: Validate permissionIds
    const validPermissions = await adminModel.getPermissionsByIds(permissionIds); // <-- you will write this query
    const validPermissionIds = validPermissions.map(p => p.id);

    // Step 2: Check if all provided permissionIds are valid
    const invalidIds = permissionIds.filter(id => !validPermissionIds.includes(id));
    if (invalidIds.length > 0) {
        return {
            code: 400,
            success: false,
            message: `Invalid permission IDs: ${invalidIds.join(', ')}`,
            data: null
        };
    }

    // Step 3: Create Role
    const roleData = await adminModel.createRole(name, description);

    // Step 4: Map permissions to the role
    await adminModel.assignPermissionsToRole(roleData.insertId, permissionIds);

    return {
        code: 200,
        success: true,
        message: 'Role created successfully',
        data: null
    };
};


exports.getPermissions = async (status) => {
    const data = await adminModel.getPermissions(status);
    return { code: 200, success: true, message: 'Permissions', data };
};

exports.createPermission = async (name, module, status = 'active') => {
    // Check if permission with the same name already exists
    const exists = await adminModel.getPermissionByName(name);
    if (exists) {
      return { code: 400, success: false, message: 'Permission already exists', data: null };
    }
  
    // Create the permission
    await adminModel.createPermission(name, module, status);
  
    return {
      code: 201,
      success: true,
      message: 'Permission created successfully',
      data: null
    };
  };

  exports.updatePermission = async (id, name, module, status) => {
    // Check if the permission exists
    const existing = await adminModel.getPermissionById(id);
    if (!existing) {
      return { code: 404, success: false, message: 'Permission not found', data: null };
    }
  
    // Optional: Check if new name already exists in another permission
    const duplicate = await adminModel.getPermissionByName(name);
    console.log(duplicate)
    if (duplicate && duplicate.id != id) {
      return { code: 400, success: false, message: 'Permission name already in use', data: null };
    }
  
    // Update the permission
    await adminModel.updatePermission(id, name, module, status);
  
    return {
      code: 200,
      success: true,
      message: 'Permission updated successfully',
      data: null
    };
  };
  

exports.getRolesAndPermissions = async () => {
    const data = await adminModel.getRolesAndPermissions();
    return { code: 200, success: true, message: 'Roles and permissions', data };
};