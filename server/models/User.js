const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [2, 'Username must be at least 2 characters'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      // sparse allows multiple documents to omit this field
      sparse: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
