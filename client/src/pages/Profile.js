import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import useForm from '../hooks/useForm.js';
import ConfirmDialog from '../components/ConfirmDialog.js';

export const Profile = () => {
  const { user, updateProfile, changePassword, deleteAccount } = useAuth();
  const { showToast } = useToast();

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  // Form 1: General Profile details
  const profileValues = {
    name: user?.name || '',
    email: user?.email || '',
    username: user?.username || '',
    phoneNumber: user?.phoneNumber || '',
  };

  const validateProfile = (values) => {
    const errors = {};
    if (!values.name || values.name.trim() === '') {
      errors.name = 'Name is required';
    }
    if (!values.email || values.email.trim() === '') {
      errors.email = 'Email is required';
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
    return errors;
  };

  const profileForm = useForm(profileValues, validateProfile);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateProfile(profileForm.values);
    if (Object.keys(validationErrors).length > 0) {
      profileForm.setErrors(validationErrors);
      return;
    }

    setProfileLoading(true);
    try {
      await updateProfile(profileForm.values);
      showToast('Profile updated successfully', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to update profile', 'error');
    } finally {
      setProfileLoading(false);
    }
  };

  // Form 2: Password change
  const passwordValues = {
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  };

  const validatePassword = (values) => {
    const errors = {};
    if (!values.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }
    if (!values.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (values.newPassword.length < 6) {
      errors.newPassword = 'Password must be at least 6 characters';
    }
    if (values.newPassword !== values.confirmNewPassword) {
      errors.confirmNewPassword = 'New passwords do not match';
    }
    return errors;
  };

  const passwordForm = useForm(passwordValues, validatePassword);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validatePassword(passwordForm.values);
    if (Object.keys(validationErrors).length > 0) {
      passwordForm.setErrors(validationErrors);
      return;
    }

    setPasswordLoading(true);
    try {
      await changePassword({
        currentPassword: passwordForm.values.currentPassword,
        newPassword: passwordForm.values.newPassword,
      });
      showToast('Password changed successfully', 'success');
      passwordForm.resetForm();
    } catch (error) {
      showToast(error.message || 'Failed to change password', 'error');
    } finally {
      setPasswordLoading(false);
    }
  };

  // Account deletion
  const handleDeleteAccountConfirm = async () => {
    try {
      await deleteAccount();
      showToast('Your account was successfully deleted. Goodbye!', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to delete account', 'error');
    } finally {
      setConfirmDeleteOpen(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.75rem' }}>Profile Settings</h1>

      {/* Profile details card */}
      <div className="dashboard-panel-card">
        <h3 className="panel-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          Account Details
        </h3>
        
        <form onSubmit={handleProfileSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="name"
              value={profileForm.values.name}
              onChange={profileForm.handleChange}
              className="form-control"
              placeholder="Full Name"
              disabled={profileLoading}
            />
            {profileForm.errors.name && <span className="form-error-msg">{profileForm.errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              type="text"
              name="username"
              value={profileForm.values.username}
              onChange={profileForm.handleChange}
              className="form-control"
              placeholder="Username"
              disabled={profileLoading}
            />
            {profileForm.errors.username && <span className="form-error-msg">{profileForm.errors.username}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number (Optional)</label>
            <input
              type="text"
              name="phoneNumber"
              value={profileForm.values.phoneNumber}
              onChange={profileForm.handleChange}
              className="form-control"
              placeholder="Phone Number"
              disabled={profileLoading}
            />
            {profileForm.errors.phoneNumber && <span className="form-error-msg">{profileForm.errors.phoneNumber}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              value={profileForm.values.email}
              onChange={profileForm.handleChange}
              className="form-control"
              placeholder="Email Address"
              disabled={profileLoading}
            />
            {profileForm.errors.email && <span className="form-error-msg">{profileForm.errors.email}</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={profileLoading}>
            {profileLoading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Password change card */}
      <div className="dashboard-panel-card">
        <h3 className="panel-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
          Change Password
        </h3>
        
        <form onSubmit={handlePasswordSubmit}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              type="password"
              name="currentPassword"
              value={passwordForm.values.currentPassword}
              onChange={passwordForm.handleChange}
              className="form-control"
              placeholder="••••••••"
              disabled={passwordLoading}
            />
            {passwordForm.errors.currentPassword && <span className="form-error-msg">{passwordForm.errors.currentPassword}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              name="newPassword"
              value={passwordForm.values.newPassword}
              onChange={passwordForm.handleChange}
              className="form-control"
              placeholder="At least 6 characters"
              disabled={passwordLoading}
            />
            {passwordForm.errors.newPassword && <span className="form-error-msg">{passwordForm.errors.newPassword}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input
              type="password"
              name="confirmNewPassword"
              value={passwordForm.values.confirmNewPassword}
              onChange={passwordForm.handleChange}
              className="form-control"
              placeholder="••••••••"
              disabled={passwordLoading}
            />
            {passwordForm.errors.confirmNewPassword && <span className="form-error-msg">{passwordForm.errors.confirmNewPassword}</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={passwordLoading}>
            {passwordLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Destructive Actions Card */}
      <div className="dashboard-panel-card" style={{ borderColor: 'var(--danger-light)' }}>
        <h3 className="panel-title" style={{ color: 'var(--danger)' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          Danger Zone
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Once you delete your account, there is no going back. All of your boards, tasks, and settings will be permanently erased.
        </p>
        <button className="btn btn-danger" onClick={() => setConfirmDeleteOpen(true)}>
          Delete My Account
        </button>
      </div>

      {/* Delete Account Dialog */}
      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title="Delete Account"
        message="Are you absolutely sure you want to delete your account? This will permanently delete your profile and all your tasks. This action cannot be undone."
        onConfirm={handleDeleteAccountConfirm}
        onCancel={() => setConfirmDeleteOpen(false)}
        confirmText="Yes, Delete My Account"
        cancelText="No, Keep My Account"
        type="danger"
      />
    </div>
  );
};

export default Profile;
