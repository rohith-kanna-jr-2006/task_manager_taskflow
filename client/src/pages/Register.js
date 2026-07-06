import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import useForm from '../hooks/useForm.js';

export const Register = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');

  const initialValues = {
    name: '',
    email: '',
    username: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  };

  const validate = (values) => {
    const errors = {};
    if (!values.name || values.name.trim() === '') {
      errors.name = 'Name is required';
    }
    
    if (!values.email || values.email.trim() === '') {
      errors.email = 'Email is required';
    } else {
      const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(values.email)) {
        errors.email = 'Please provide a valid email address';
      }
    }

    if (!values.username || values.username.trim() === '') {
      errors.username = 'Username is required';
    } else if (values.username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }

    if (values.phoneNumber && values.phoneNumber.trim() !== '') {
      const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
      if (!phoneRegex.test(values.phoneNumber)) {
        errors.phoneNumber = 'Please provide a valid phone number';
      }
    }

    if (!values.password) {
      errors.password = 'Password is required';
    } else if (values.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (values.password !== values.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    return errors;
  };

  const {
    values,
    errors,
    setErrors,
    isSubmitting,
    setIsSubmitting,
    handleChange,
  } = useForm(initialValues, validate);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await register(values.name, values.email, values.username, values.phoneNumber, values.password, values.confirmPassword);
      showToast('Account registered successfully', 'success');
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Please check details.');
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 11 12 14 22 4"></polyline>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
            </svg>
          </div>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Get started with your custom TaskFlow board</p>
        </div>

        {errorMsg && <div className="auth-alert-error">{errorMsg}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Name */}
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="name"
              value={values.name}
              onChange={handleChange}
              className="form-control"
              placeholder="John Doe"
              disabled={isSubmitting}
            />
            {errors.name && <span className="form-error-msg">{errors.name}</span>}
          </div>

          {/* Username */}
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              type="text"
              name="username"
              value={values.username}
              onChange={handleChange}
              className="form-control"
              placeholder="johndoe"
              disabled={isSubmitting}
            />
            {errors.username && <span className="form-error-msg">{errors.username}</span>}
          </div>

          {/* Phone Number */}
          <div className="form-group">
            <label className="form-label">Phone Number (Optional)</label>
            <input
              type="text"
              name="phoneNumber"
              value={values.phoneNumber}
              onChange={handleChange}
              className="form-control"
              placeholder="+1234567890"
              disabled={isSubmitting}
            />
            {errors.phoneNumber && <span className="form-error-msg">{errors.phoneNumber}</span>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              value={values.email}
              onChange={handleChange}
              className="form-control"
              placeholder="name@example.com"
              disabled={isSubmitting}
            />
            {errors.email && <span className="form-error-msg">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              value={values.password}
              onChange={handleChange}
              className="form-control"
              placeholder="Min 6 characters"
              disabled={isSubmitting}
            />
            {errors.password && <span className="form-error-msg">{errors.password}</span>}
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={values.confirmPassword}
              onChange={handleChange}
              className="form-control"
              placeholder="Re-enter password"
              disabled={isSubmitting}
            />
            {errors.confirmPassword && <span className="form-error-msg">{errors.confirmPassword}</span>}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary auth-btn-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Registering...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
