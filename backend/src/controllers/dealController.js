const Deal = require('../models/Deal');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/response');

// ─── GET /api/deals ──────────────────────────────────────
/**
 * Query params:
 *   category   – filter by category (string)
 *   access     – filter by access level: "public" | "locked"
 *   search     – full-text search on title & description (case-insensitive)
 *   page       – pagination page (default 1)
 *   limit      – results per page (default 12, max 50)
 *   sort       – "savings_asc" | "savings_desc" | "newest" (default newest)
 */
const getDeals = async (req, res, next) => {
  try {
    const { category, access, search, sort } = req.query;
    let page = parseInt(req.query.page, 10) || 1;
    let limit = parseInt(req.query.limit, 10) || 12;

    // Guard pagination bounds
    if (page < 1) page = 1;
    if (limit < 1) limit = 1;
    if (limit > 50) limit = 50;

    // ── Build query filter ──────────────────────────────
    const filter = { isActive: true };

    if (category) {
      filter.category = category.toLowerCase();
    }

    if (access && ['public', 'locked'].includes(access)) {
      filter.accessLevel = access;
    }

    if (search && search.trim().length > 0) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: escaped, $options: 'i' } },
        { description: { $regex: escaped, $options: 'i' } }
      ];
    }

    // ── Sort ────────────────────────────────────────────
    let sortObj = { createdAt: -1 }; // default: newest
    if (sort === 'savings_asc') sortObj = { estimatedSavings: 1 };
    if (sort === 'savings_desc') sortObj = { estimatedSavings: -1 };

    // ── Execute ─────────────────────────────────────────
    const [deals, total] = await Promise.all([
      Deal.find(filter).sort(sortObj).skip((page - 1) * limit).limit(limit).lean(),
      Deal.countDocuments(filter)
    ]);

    return paginatedResponse(res, deals, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/deals/:dealId ──────────────────────────────
const getDealById = async (req, res, next) => {
  try {
    const deal = await Deal.findOne({
      _id: req.params.dealId,
      isActive: true
    }).lean();

    if (!deal) {
      return errorResponse(res, 404, 'Deal not found.');
    }

    return successResponse(res, deal);
  } catch (err) {
    next(err);
  }
};

module.exports = { getDeals, getDealById };
