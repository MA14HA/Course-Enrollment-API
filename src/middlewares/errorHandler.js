const errorHandler = (err, req, res, next) => {
    // Default status code
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // --------------------------
    // Mongoose: Invalid ObjectId
    // --------------------------
    if (err.name === "CastError") {
        statusCode = 404;
        message = "Resource not found.";
    }

    // --------------------------
    // Mongoose Validation Errors
    // --------------------------
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map(val => val.message)
            .join(", ");
    }

    // --------------------------
    // Mongoose Duplicate Key Error
    // --------------------------
    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue)[0];
        message = `${field} already exists.`;
    }

    // --------------------------
    // JWT Errors
    // --------------------------
    if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid token. Please re-login.";
    }

    if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Session expired. Please log in again.";
    }

    // --------------------------
    // Logging (always log stack)
    // --------------------------
    console.error(`❌ ERROR: ${statusCode} - ${err.stack}`);

    // --------------------------
    // Send Response
    // --------------------------
    const response = {
        success: false,
        message,
    };

    if (process.env.NODE_ENV === "development") {
        response.stack = err.stack;
    }

    return res.status(statusCode).json(response);
};

module.exports = errorHandler;
