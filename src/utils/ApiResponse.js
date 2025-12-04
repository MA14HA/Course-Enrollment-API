/**
 * @class ApiResponse
 * @description Standardized response wrapper for successful API calls.
 */
class ApiResponse {
    /**
     * @constructor
     * @param {number} statusCode - HTTP status code.
     * @param {object | array | null} data - Response payload.
     * @param {string} message - Response message.
     * @param {object} meta - Additional metadata (pagination, count, etc.)
     */
    constructor(statusCode, data, message = "Success", meta = null) {
        this.success = statusCode < 400;
        this.message = message;
        this.data = data;
        
        if (meta) {
            this.meta = meta;
        }
        
        this.timestamp = new Date().toISOString();
    }
}

module.exports = ApiResponse;
