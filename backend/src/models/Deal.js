const mongoose = require('mongoose');

/**
 * accessLevel controls who can claim the deal:
 *   "public"  → any authenticated user
 *   "locked"  → only verified users
 */
const ACCESS_LEVELS = ['public', 'locked'];

const CATEGORIES = [
  'cloud',
  'marketing',
  'analytics',
  'productivity',
  'security',
  'design',
  'devtools',
  'communication'
];

const dealSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Deal title is required.'],
      trim: true,
      maxlength: [120, 'Title must be at most 120 characters.']
    },
    description: {
      type: String,
      required: [true, 'Deal description is required.'],
      trim: true,
      maxlength: [1000, 'Description must be at most 1 000 characters.']
    },
    partner: {
      name: {
        type: String,
        required: [true, 'Partner name is required.'],
        trim: true
      },
      logoUrl: {
        type: String,
        trim: true,
        default: ''
      },
      website: {
        type: String,
        trim: true,
        default: ''
      }
    },
    category: {
      type: String,
      required: [true, 'Category is required.'],
      enum: { values: CATEGORIES, message: 'Invalid category.' },
      lowercase: true
    },
    accessLevel: {
      type: String,
      required: true,
      enum: { values: ACCESS_LEVELS, message: 'Invalid access level.' },
      default: 'public'
    },
    /**
     * Human-readable string, e.g. "$500 in credits" or "50% off first year"
     */
    dealValue: {
      type: String,
      required: [true, 'Deal value description is required.'],
      trim: true
    },
    /**
     * Numeric dollar equivalent – used for sorting / display
     */
    estimatedSavings: {
      type: Number,
      required: [true, 'Estimated savings amount is required.'],
      min: [0, 'Estimated savings cannot be negative.']
    },
    /**
     * What the startup must satisfy to claim this deal.
     * Free-text for now; a production system would model
     * structured eligibility rules.
     */
    eligibilityConditions: {
      type: String,
      trim: true,
      default: 'Open to all verified startups.'
    },
    /**
     * ISO date string – null means the deal is evergreen.
     */
    expiresAt: {
      type: Date,
      default: null
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    versionKey: false,
    timestamps: true // createdAt, updatedAt
  }
);

// ─── Indexes ─────────────────────────────────────────────
dealSchema.index({ category: 1 });
dealSchema.index({ accessLevel: 1 });
dealSchema.index({ isActive: 1, expiresAt: 1 });
// Compound: listing queries filter by active + category
dealSchema.index({ isActive: 1, category: 1, accessLevel: 1 });

module.exports = mongoose.model('Deal', dealSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.ACCESS_LEVELS = ACCESS_LEVELS;
