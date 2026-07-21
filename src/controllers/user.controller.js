import { User } from "../models/user.model.js";

const generateAccessAndRefreshToken = async (req, res, userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    console.error("Token Generation Error:", error);

    return res.status(500).json({
      error: `Something went wrong while generating access or refresh token.`,
    });
  }
};

const register = async (req, res) => {
  //Email OTP integration (Pending...)  
  const { fullName, email } = req.body;

  if ([fullName, email].some((field) => field?.trim() === "")) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const existedUser = User.findOne({ email });

  if (existedUser) {
    return res.status(409).json({ error: "User with email already exist." });
  }

  const user = await User.create({
    fullName,
    email,
  });

  const createdUser = await User.findById(user._id).select("-refreshToken");

  if (!createdUser) {
    return res
      .status(500)
      .json({ error: "Something went wrong while registering the user." });
  }

  return res
    .status(201)
    .json({ createdUser, success: "User registered successfully." });
};

const login = async () => {};

const logout = async () => {};

export { register, login, logout };
