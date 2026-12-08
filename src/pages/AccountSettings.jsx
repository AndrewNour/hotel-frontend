import React, { useEffect, useState } from 'react';
import { Save, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import ImageUploadField from '../components/common/ImageUploadField';

const AccountSettings = () => {
  const { user, updateProfile } = useAuth();
  const { t, isArabic } = useLanguage();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setUsername(user.username || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setAvatar(user.avatar || '');
    }
  }, [user]);

  // Persist avatar upload or removal IMMEDIATELY so refreshing never brings back a deleted photo
  const handleAvatarChange = async (newAvatarValue) => {
    const prevAvatar = avatar;
    setAvatar(newAvatarValue);
    try {
      await updateProfile({ avatar: newAvatarValue });
      showToast(
        newAvatarValue
          ? isArabic
            ? 'تم تحديث الصورة الشخصية بنجاح'
            : 'Profile photo updated!'
          : isArabic
          ? 'تم حذف الصورة الشخصية نهائياً'
          : 'Profile photo removed!',
        'success'
      );
    } catch (err) {
      setAvatar(prevAvatar);
      showToast(err.response?.data?.message || 'Failed to update photo', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      showToast(t('passwordMismatch'), 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        username,
        email,
        phone,
        avatar,
      };
      if (newPassword.trim()) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      await updateProfile(payload);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast(t('profileUpdatedSuccess'), 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container section" style={{ maxWidth: '820px' }}>
      <div className="section-header">
        <div>
          <h1 className="section-title serif-heading">{t('accountSettingsTitle')}</h1>
          <p className="section-desc">{t('accountSettingsDesc')}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Profile Photo Card */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <ImageUploadField
            variant="avatar"
            label={t('profilePhotoLabel')}
            value={avatar}
            onChange={handleAvatarChange}
          />
        </div>

        {/* Personal Details Card */}
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserIcon size={18} color="var(--gold)" /> {t('personalInfoTitle')}
          </h2>

          <div className="form-grid-2">
            <div className="form-group">
              <label>{t('fullNameLabel')}</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="form-group">
              <label>{t('usernameLabel')}</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t('usernamePlaceholder')}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label>{t('emailLabel')}</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className="form-group">
              <label>{t('phoneLabel')}</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Security / Change Password Card */}
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={18} color="var(--gold)" /> {t('securityTitle')}
          </h2>

          <div className="form-group">
            <label>{t('currentPasswordLabel')}</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••"
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label>{t('newPasswordLabel')}</label>
              <input
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••"
              />
            </div>

            <div className="form-group">
              <label>{t('confirmPasswordLabel')}</label>
              <input
                type="password"
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••"
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-gold" disabled={saving} style={{ paddingInline: '2rem' }}>
            <Save size={16} />
            <span>{saving ? '...' : t('saveProfileBtn')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default AccountSettings;
