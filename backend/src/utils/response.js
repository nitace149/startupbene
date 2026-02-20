/**
 * Standardised response envelope.
 * Every route returns { success, data?, message?, pagination? }
 */

const successResponse = (res, data, statusCode = 200, message = null) => {
  const body = { success: true };
  if (message) body.message = message;
  if (Array.isArray(data)) {
    body.data = data;
  } else if (data !== undefined && data !== null) {
    body.data = data;
  }
  return res.status(statusCode).json(body);
};

const paginatedResponse = (res, data, total, page, limit) => {
  return res.status(200).json({
    success: true,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total
    }
  });
};

const errorResponse = (res, statusCode, message) => {
  return res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = { successResponse, paginatedResponse, errorResponse };
