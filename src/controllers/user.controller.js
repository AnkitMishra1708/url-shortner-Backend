import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { transporter } from "../config/mail.config.js";

const generateAccessAndRefreshToken = async (userId, res) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      return res
        .status(404)
        .json({ error: "User not found for token generation." });
    }

    const refreshToken = user.generateRefreshToken();
    const accessToken = user.generateAccessToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    console.error("Token Generation Error:", error);
    return res.status(500).json({
      error: "Something went wrong while generating access or refresh token.",
    });
  }
};

const register = async (req, res) => {
  const { fullName, email } = req.body;

  if ([fullName, email].some((field) => field?.trim() === "")) {
    return res.status(400).json({ error: "All fields are required." });
  }

  try {
    const existedUser = await User.findOne({ email });

    if (existedUser) {
      return res.status(409).json({ error: "User with email already exist." });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const signupToken = jwt.sign(
      { fullName, email, otp },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "5m" }
    );

    await transporter.sendMail({
      from: `"URL Shortener" <${process.env.SMTP_FROM_EMAIL}>`,
      to: email,
      subject: "Verification code",
      html: `<h3>Welcome ${fullName}!</h3><p>Your verification code is <b>${otp}</b>.</p><p>It will expire in 5 minutes.</p>`,
    });

    return res.status(200).json({
      success: true,
      message: "OTP sent to email.",
      signupToken,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ error: "Failed to send verification email." });
  }
};

const verifyOTPAndRegister = async (req, res) => {
  const { userOtp, signupToken } = req.body;

  if (!userOtp || !signupToken) {
    return res
      .status(400)
      .json({ error: "OTP and verification token are required." });
  }

  try {
    const decoded = jwt.verify(signupToken, process.env.REFRESH_TOKEN_SECRET);

    if (decoded.otp !== userOtp) {
      return res.status(400).json({ error: "Invalid OTP code." });
    }

    const existedUser = await User.findOne({ email: decoded.email });

    if (existedUser) {
      return res.status(409).json({ error: "User with email already exist." });
    }

    const user = await User.create({
      fullName: decoded.fullName,
      email: decoded.email,
    });

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
      user._id
    );

    const createdUser = await User.findById(user._id).select("-refreshToken");

    if (!createdUser) {
      return res
        .status(500)
        .json({ error: "Something went wrong while finalizing registration." });
    }

    const options = {
      httpOnly: true,
      secure: true,
    };

    return res
      .status(201)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", refreshToken, options)
      .json({
        success: true,
        message: "User registered and verified successfully.",
        user: createdUser,
        accessToken,
        refreshToken,
      });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res
        .status(400)
        .json({ error: "OTP has expired. Please try again." });
    }
    console.log(error);
    return res
      .status(400)
      .json({ error: "Invalid or tampered verification token." });
  }
};

const login = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required." });
  }

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res
        .status(400)
        .json({ error: "User doesn't exist. Create a new account." });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const loginToken = jwt.sign(
      { userId: user._id, email: user.email, otp },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "5m" }
    );

    await transporter.sendMail({
      from: `"URL Shortener" <${process.env.SMTP_FROM_EMAIL}>`,
      to: email,
      subject: "Verification Code",
      html: `<h3>Welcome Back!</h3><p>Your login OTP is <b>${otp}</b>.</p><p>This code will expire in 5 minutes.</p>`,
    });

    return res.status(200).json({
      success: true,
      message: "Login OTP sent to your email successfully.",
      loginToken,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ error: "Internal server error while processing login request." });
  }
};

const verifyOTPAndLogin = async (req, res) => {
  const { userOtp, loginToken } = req.body;

  if (!userOtp || !loginToken) {
    return res.status(400).json({ error: "OTP and login token are required." });
  }

  try {
    const decoded = jwt.verify(loginToken, process.env.REFRESH_TOKEN_SECRET);

    if (decoded.otp !== userOtp) {
      return res.status(400).json({ error: "Invalid OTP code." });
    }

    const tokenData = await generateAccessAndRefreshToken(decoded.userId);
    if (!tokenData) return;

    const { accessToken, refreshToken } = tokenData;

    const user = await User.findById(decoded.userId).select("-refreshToken");

    const options = {
      httpOnly: true,
      secure: true,
    };

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", refreshToken, options)
      .json({
        success: true,
        message: "User Logged in successfully.",
        user,
        accessToken,
        refreshToken,
      });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(400).json({
        error: "Your login OTP has expired. Please request a new one.",
      });
    }
    return res.status(400).json({ error: "Invalid or tampered login token." });
  }
};

const logout = async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: {
        refreshToken: 1,
      },
    },
    { returnDocument: "after" }
  );

  const option = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("accessToken", option)
    .clearCookie("refreshToken", option)
    .json({ success: true, message: "User logged Out." });
};

export { register, verifyOTPAndRegister, login, verifyOTPAndLogin, logout };
