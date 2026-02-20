const Claim = require('../models/Claim');
const Deal = require('../models/Deal');
const { successResponse, errorResponse } = require('../utils/response');

// ─── POST /api/claims  (protected) ───────────────────────
/**
 * Body: { dealId }
 *
 * Authorization rules:
 *   1. Deal must exist and be active.
 *   2. If deal.accessLevel === "locked", req.user.verified must be true.
 *   3. The user must not already have a claim on this deal.
 *
 * On success the claim is created with status "pending".
 * A simulated auto-approve runs after a short delay for
 * public deals to demonstrate the status transition.
 */
const claimDeal = async (req, res, next) => {
  try {
    const { dealId } = req.body;

    if (!dealId) {
      return errorResponse(res, 400, 'dealId is required.');
    }

    // 1. Fetch deal
    const deal = await Deal.findOne({ _id: dealId, isActive: true });
    if (!deal) {
      return errorResponse(res, 404, 'Deal not found or no longer active.');
    }

    // 2. Access-level gate
    if (deal.accessLevel === 'locked' && !req.user.verified) {
      return errorResponse(
        res,
        403,
        'This deal requires a verified account. Please verify your account first.'
      );
    }

    // 3. Duplicate check
    const existing = await Claim.findOne({ user: req.user._id, deal: dealId });
    if (existing) {
      return errorResponse(res, 409, 'You have already claimed this deal.');
    }

    // 4. Create claim
    const claim = await Claim.create({
      user: req.user._id,
      deal: dealId,
      status: 'pending'
    });

    // 5. Simulated auto-approve for public deals
    //    (mimics an async review process)
    if (deal.accessLevel === 'public') {
      setTimeout(async () => {
        try {
          claim.status = 'approved';
          await claim.save();
        } catch (_) {
          // silent – best effort simulation
        }
      }, 2000);
    }

    // Return the claim with populated references for immediate UI use
    const populated = await Claim.findById(claim._id)
      .populate('deal', 'title category dealValue partner')
      .lean();

    return successResponse(res, populated, 201, 'Deal claimed successfully.');
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/claims/me  (protected) ─────────────────────
/**
 * Returns all claims made by the authenticated user,
 * with deal details populated.
 */
const getMyClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({ user: req.user._id })
      .populate('deal', 'title category dealValue partner estimatedSavings accessLevel')
      .sort({ claimedAt: -1 })
      .lean();

    return successResponse(res, claims);
  } catch (err) {
    next(err);
  }
};

module.exports = { claimDeal, getMyClaims };
