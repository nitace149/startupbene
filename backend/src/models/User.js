const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [80, 'Name must be at most 80 characters.']
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        'Please enter a valid email address.'
      ]
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
      minlength: [6, 'Password must be at least 6 characters.']
    },
    /**
     * verified: false  → user can only claim PUBLIC deals
     * verified: true   → user can claim LOCKED deals as well
     *
     * In a production system this flag would be set by an
     * email-verification or manual-review flow.  For this
     * prototype it defaults to false and can be toggled via
     * the /auth/verify endpoint (simulates approval).
     */
    verified: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    // Disable versionKey (__v) for cleaner documents
    versionKey: false
  }
);

// ─── Indexes ─────────────────────────────────────────────
userSchema.index({ email: 1 }, { unique: true });

// ─── Pre-save: hash password ─────────────────────────────
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ─── Instance method: compare password ───────────────────
userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// ─── Virtual: safe public representation ─────────────────
userSchema.virtual('publicProfile').get(function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    verified: this.verified,
    createdAt: this.createdAt
  };
});

module.exports = mongoose.model('User', userSchema);
