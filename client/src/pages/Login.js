import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import useForm from '../hooks/useForm.js';

export const Login = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');

  const initialValues = {
    identifier: '',
    password: '',
  };

  const validate = (values) => {
    const errors = {};
    if (!values.identifier || values.identifier.trim() === '') {
      errors.identifier = 'Email or Username is required';
    }
    if (!values.password) {
      errors.password = 'Password is required';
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
      await login(values.identifier, values.password);
      showToast('Logged in successfully', 'success');
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
      showToast(err.message || 'Login failed', 'error');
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
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Login to manage your enterprise workflow</p>
        </div>

        {errorMsg && <div className="auth-alert-error">{errorMsg}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Email or Username */}
          <div className="form-group">
            <label className="form-label">Email or Username</label>
            <input
              type="text"
              name="identifier"
              value={values.identifier}
              onChange={handleChange}
              className="form-control"
              placeholder="name@example.com or username"
              disabled={isSubmitting}
            />
            {errors.identifier && <span className="form-error-msg">{errors.identifier}</span>}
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
              placeholder="••••••••"
              disabled={isSubmitting}
            />
            {errors.password && <span className="form-error-msg">{errors.password}</span>}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary auth-btn-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Logging in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account? <Link to="/register">Create one</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
