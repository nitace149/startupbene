const mongoose = require('mongoose');

/**
 * Status lifecycle:
 *   pending   → initial state after claiming
 *   approved  → admin or auto-approved (simulated in this prototype)
 *   rejected  → claim was denied
 *
 * Transitions:
 *   pending → approved | rejected
 */
const CLAIM_STATUSES = ['pending', 'approved', 'rejected'];

const claimSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required.']
    },
    deal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Deal',
      required: [true, 'Deal reference is required.']
    },
    status: {
      type: String,
      enum: { values: CLAIM_STATUSES, message: 'Invalid claim status.' },
      default: 'pending'
    },
    /**
     * Timestamps for audit trail
     */
    claimedAt: {
      type: Date,
      default: Date.now
    },
    resolvedAt: {
      type: Date,
      default: null
    }
  },
  {
    versionKey: false
  }
);

// ─── Indexes ─────────────────────────────────────────────
// A user can only have ONE claim per deal (enforced at DB level)
claimSchema.index({ user: 1, deal: 1 }, { unique: true });
// Dashboard queries: fetch all claims for a user
claimSchema.index({ user: 1, status: 1 });

// ─── Pre-save: set resolvedAt when status leaves "pending" ──
claimSchema.pre('save', function setResolved(next) {
  if (this.isModified('status') && this.status !== 'pending' && !this.resolvedAt) {
    this.resolvedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Claim', claimSchema);
module.exports.CLAIM_STATUSES = CLAIM_STATUSES;
