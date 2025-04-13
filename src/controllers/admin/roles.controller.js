
const rolesServices = require('../../services/admin/roles.service');
const sendResponse = require("../../middlewares/sendResponse")

exports.getRoles = async (req, res, next) => {
    try {
        const result = await rolesServices.getRoles(req.query.status)
        sendResponse(res, result.success, result.code, result.message, result.data);
    } catch (err) {
        next(err)
    }
}

exports.updateRole = async (req, res, next) => {
    try {
        const {id} = req.params
        const {name,description,status,permissionIds} =req.body

        if(!name || !description ||!status ||!id){
            sendResponse(res, false, 400, 'All fields are required', null);
        }
        if(permissionIds.length<=0){
            sendResponse(res, false, 400, 'Atleast One permission needed', null);
        }
        const result = await rolesServices.updateRole(name,description,status,id,permissionIds)
        sendResponse(res, result.success, result.code, result.message, result.data);
    } catch (err) {
        next(err)
    }
}

exports.createRole = async (req, res, next) => {
    try {
        const {name,description,permissionIds} =req.body
        if(!name || !description){
            sendResponse(res, false, 400, 'All fields are required', null);
        }
        if(permissionIds.length<=0){
            sendResponse(res, false, 400, 'Atleast One permission needed', null);
        }

        const result = await rolesServices.createRole(name,description,permissionIds)
        sendResponse(res, result.success, result.code, result.message, result.data);
    } catch (err) {
        next(err)
    }
}

exports.getPermissions = async (req, res, next) => {
    try {
        const result = await rolesServices.getPermissions(req.query.status)
        sendResponse(res, result.success, result.code, result.message, result.data);
    } catch (err) {
        next(err)
    }
}

exports.updatePermission = async (req, res, next) => {
    try {
        const {id}=req.params
        console.log(req.params.id)
        const {name,module,status} =req.body
        if(!name || !module ||!status ||!id){
            sendResponse(res, false, 400, 'All fields are required', null);
        }
        const result = await rolesServices.updatePermission(id,name,module,status,)
        sendResponse(res, result.success, result.code, result.message, result.data);
    } catch (err) {
        next(err)
    }
}

exports.createPermission = async (req, res, next) => {
    try {
        const {name,module} =req.body
        if(!name || !module){
            sendResponse(res, false, 400, 'All fields are required', null);
        }
        const result = await rolesServices.createPermission(name,module)
        sendResponse(res, result.success, result.code, result.message, result.data);
    } catch (err) {
        next(err)
    }
}

exports.getRolesAndPermissions = async (req, res, next) => {
    try {
        const result = await rolesServices.getRolesAndPermissions()
        sendResponse(res, result.success, result.code, result.message, result.data);
    } catch (err) {
        next(err)
    }
}