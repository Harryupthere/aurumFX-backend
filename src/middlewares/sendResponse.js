const sendResponse = (res, success=false,code = 200, message = '', data = null) => {
    return res.status(code).json({
      code,
      success,
      message,
      data,
    });
  };
  
  module.exports = sendResponse;
  