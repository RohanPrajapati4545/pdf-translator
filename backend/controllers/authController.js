const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("./../models/userSchema");

// REGISTER
const register = async (req, res) => {
  try {
    const { name, email, contact, password, confirm_password } = req.body;

    console.log(req.body);

    // Check required fields
    if (!name || !email || !contact || !password || !confirm_password) {
      return res.status(400).json({
        msg: "All fields are required",
      });
    }

    // Check password match
    if (password !== confirm_password) {
      return res.status(400).json({
        msg: "Passwords do not match",
      });
    }

    // Check existing user
    const userExist = await User.findOne({ email });

    if (userExist) {
      return res.status(400).json({
        msg: "User already exists",
      });
    }

    // Hash password
    const hashedPass = await bcrypt.hash(password, 10);

    // Create user
    const dataCreated = await User.create({
      name,
      email,
      contact,
      password: hashedPass,
    });

    res.status(201).json({
      msg: "Registered successfully",
      dataCreated,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      msg: "Internal server error",
    });
  }
};


// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
      return res.status(400).json({
        msg: "All fields are required",
      });
    }

    // Find user
    const userExist = await User.findOne({ email });

    if (!userExist) {
      return res.status(400).json({
        msg: "You are not a registered user",
      });
    }

    // Compare password
    const passwordMatch = await bcrypt.compare(
      password,
      userExist.password
    );

    if (!passwordMatch) {
      return res.status(400).json({
        msg: "Email or password invalid",
      });
    }

    // Create JWT
    const token = jwt.sign(
      {
        id: userExist._id,
        email: userExist.email,
        role: userExist.role,
      },
      process.env.JWT_SECRET_KEY,
      {
        expiresIn: "2h",
      }
    );

    res.status(200).json({
      msg: "You have logged in",
      token,
      role: userExist.role,
      user: userExist,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      msg: "Internal server error",
    });
  }
};

module.exports = {
  register,
  login,
};