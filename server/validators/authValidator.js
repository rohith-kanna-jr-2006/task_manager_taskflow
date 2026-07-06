const validateRegister = (req, res, next) => {
  const { name, email, username, phoneNumber, password, confirmPassword } = req.body;
  const errors = {};

  if (!name || name.trim() === '') {
    errors.name = 'Name is required';
  } else if (name.length > 50) {
    errors.name = 'Name cannot be longer than 50 characters';
  }

  if (!email || email.trim() === '') {
    errors.email = 'Email is required';
  } else {
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      errors.email = 'Please provide a valid email address';
    }
  }

  if (!username || username.trim() === '') {
    errors.username = 'Username is required';
  } else {
    const usernameRegex = /^[a-zA-Z0-9_-]{3,30}$/;
    if (!usernameRegex.test(username)) {
      errors.username = 'Username must be 3-30 characters and can only contain letters, numbers, underscores, or hyphens';
    }
  }

  if (phoneNumber && phoneNumber.trim() !== '') {
    const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
    if (!phoneRegex.test(phoneNumber)) {
      errors.phoneNumber = 'Please provide a valid phone number';
    }
  }

  if (!password) {
    errors.password = 'Password is required';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
      statusCode: 400,
      timestamp: new Date().toISOString(),
    });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { identifier, password } = req.body;
  const errors = {};

  if (!identifier || identifier.trim() === '') {
    errors.identifier = 'Email or Username is required';
  }
  if (!password) {
    errors.password = 'Password is required';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
      statusCode: 400,
      timestamp: new Date().toISOString(),
    });
  }

  next();
};

const validateProfileUpdate = (req, res, next) => {
  const { name, email, username, phoneNumber } = req.body;
  const errors = {};

  if (!name || name.trim() === '') {
    errors.name = 'Name is required';
  }

  if (!email || email.trim() === '') {
    errors.email = 'Email is required';
  } else {
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      errors.email = 'Please provide a valid email address';
    }
  }

  if (!username || username.trim() === '') {
    errors.username = 'Username is required';
  } else {
    const usernameRegex = /^[a-zA-Z0-9_-]{3,30}$/;
    if (!usernameRegex.test(username)) {
      errors.username = 'Username must be 3-30 characters and can only contain letters, numbers, underscores, or hyphens';
    }
  }

  if (phoneNumber && phoneNumber.trim() !== '') {
    const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
    if (!phoneRegex.test(phoneNumber)) {
      errors.phoneNumber = 'Please provide a valid phone number';
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
      statusCode: 400,
      timestamp: new Date().toISOString(),
    });
  }

  next();
};

const validateChangePassword = (req, res, next) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;
  const errors = {};

  if (!currentPassword) {
    errors.currentPassword = 'Current password is required';
  }

  if (!newPassword) {
    errors.newPassword = 'New password is required';
  } else if (newPassword.length < 6) {
    errors.newPassword = 'New password must be at least 6 characters';
  }

  if (newPassword !== confirmNewPassword) {
    errors.confirmNewPassword = 'Passwords do not match';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
      statusCode: 400,
      timestamp: new Date().toISOString(),
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateProfileUpdate,
  validateChangePassword,
};
