import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      fullName: {
        type: String,
        required: [true, "FullName is required."],
      },
      email: {
        type: String,
        required: [true, "Email is required."],
        unique: true,
        trim: true,
      },
      refreshToken: {
        type: String,
      },
    },
  },
  { timestamps: true }
);

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      fullName: this.fullName,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
    }
  );
};

userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    {
      _id: this._id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
    }
  );
};

const User = userSchema.model("User", userSchema);

export { User };
