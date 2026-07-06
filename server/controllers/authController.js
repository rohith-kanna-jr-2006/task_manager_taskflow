const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Task = require('../models/Task');

// Generate JWT token helper
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, username, phoneNumber, password } = req.body;

    // Check if user exists by email
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email address',
        data: null,
        errors: { email: 'Email address already in use' },
        statusCode: 400,
        timestamp: new Date().toISOString(),
      });
    }

    // Check if username is taken
    const usernameExists = await User.findOne({ username: username.toLowerCase() });
    if (usernameExists) {
      return res.status(400).json({
        success: false,
        message: 'Username is already taken',
        data: null,
        errors: { username: 'Username already in use' },
        statusCode: 400,
        timestamp: new Date().toISOString(),
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      username,
      phoneNumber: phoneNumber || '',
      password,
    });

    if (user) {
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          token: generateToken(user._id),
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            username: user.username,
            phoneNumber: user.phoneNumber,
            role: user.role,
            avatar: user.avatar,
            createdAt: user.createdAt,
          },
        },
        errors: null,
        statusCode: 201,
        timestamp: new Date().toISOString(),
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid user data',
        data: null,
        errors: null,
        statusCode: 400,
        timestamp: new Date().toISOString(),
      });
    }
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;

    // Check for user by email or username
    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { username: identifier.toLowerCase() },
      ],
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        data: null,
        errors: { auth: 'Invalid email/username or password' },
        statusCode: 401,
        timestamp: new Date().toISOString(),
      });
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        data: null,
        errors: { auth: 'Invalid email/username or password' },
        statusCode: 401,
        timestamp: new Date().toISOString(),
      });
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token: generateToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          username: user.username,
          phoneNumber: user.phoneNumber,
          role: user.role,
          avatar: user.avatar,
          createdAt: user.createdAt,
        },
      },
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user / clear token (on client)
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = async (req, res, next) => {
  try {
    res.json({
      success: true,
      message: 'Logged out successfully',
      data: null,
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
        errors: null,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }

    res.json({
      success: true,
      message: 'User profile retrieved successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          username: user.username,
          phoneNumber: user.phoneNumber,
          role: user.role,
          avatar: user.avatar,
          createdAt: user.createdAt,
        },
      },
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, email, username, phoneNumber, avatar } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
        errors: null,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }

    // Check if new email is already taken by another user
    if (email && email.toLowerCase() !== user.email.toLowerCase()) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use by another user',
          data: null,
          errors: { email: 'Email address already in use' },
          statusCode: 400,
          timestamp: new Date().toISOString(),
        });
      }
      user.email = email;
    }

    // Check if new username is already taken by another user
    if (username && username.toLowerCase() !== (user.username || '').toLowerCase()) {
      const usernameExists = await User.findOne({ username: username.toLowerCase() });
      if (usernameExists) {
        return res.status(400).json({
          success: false,
          message: 'Username is already taken by another user',
          data: null,
          errors: { username: 'Username already in use' },
          statusCode: 400,
          timestamp: new Date().toISOString(),
        });
      }
      user.username = username;
    }

    if (name) user.name = name;
    if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
    if (avatar !== undefined) user.avatar = avatar;

    const updatedUser = await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          username: updatedUser.username,
          phoneNumber: updatedUser.phoneNumber,
          role: updatedUser.role,
          avatar: updatedUser.avatar,
          createdAt: updatedUser.createdAt,
        },
      },
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
        errors: null,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Invalid current password',
        data: null,
        errors: { currentPassword: 'The current password you entered is incorrect' },
        statusCode: 400,
        timestamp: new Date().toISOString(),
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully',
      data: null,
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user account
// @route   DELETE /api/auth/delete-account
// @access  Private
const deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Delete all tasks associated with the user
    await Task.deleteMany({ userId });

    // Delete user
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
        errors: null,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }

    res.json({
      success: true,
      message: 'Account and associated tasks deleted successfully',
      data: null,
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
};
