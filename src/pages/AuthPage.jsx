import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';

const AuthPage = () => {
  const { login, register } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedUser = await login(identifier, password);
        showToast(`${t('welcomeBack')}, ${loggedUser.name}!`, 'success');
        if (loggedUser.role === 'admin' || loggedUser.role === 'staff') {
          navigate('/admin');
        } else {
          navigate(location.state?.from || '/');
        }
      } else {
        const createdUser = await register({ name, email, username: username || undefined, password, phone });
        showToast(`${t('welcomeBack')}, ${createdUser.name}!`, 'success');
        navigate(location.state?.from || '/');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section" style={{ maxWidth: '500px' }}>
      <div className="card" style={{ padding: '2.1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div className="brand-emblem" style={{ margin: '0 auto 0.85rem', width: '54px', height: '54px', fontSize: '1.5rem' }}>
            A
          </div>
          <h1 className="section-title serif-heading" style={{ fontSize: '2rem', marginBottom: '0.45rem' }}>
            {mode === 'login' ? t('welcomeBack') : t('createAccount')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {mode === 'login' ? t('authSubtitleLogin') : t('authSubtitleReg')}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label>{t('fullNameLabel')}</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder={t('fullNameLabel')}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>{t('emailLabel')}</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="name@example.com"
                  />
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

              <div className="form-group">
                <label>{t('phoneLabel')}</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+20 100 000 0000" />
              </div>
            </>
          )}

          {mode === 'login' && (
            <div className="form-group">
              <label>{t('identifierLabel')}</label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                placeholder={t('identifierPlaceholder')}
              />
            </div>
          )}

          <div className="form-group">
            <label>{t('passwordLabel')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="••••••"
            />
          </div>

          <button type="submit" className="btn btn-gold" style={{ width: '100%', padding: '0.88rem', marginTop: '0.25rem' }} disabled={submitting}>
            <KeyRound size={16} />
            <span>{submitting ? '...' : mode === 'login' ? t('signInBtn') : t('signUpBtn')}</span>
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setMode((m) => (m === 'login' ? 'register' : 'login'))}
          >
            {mode === 'login' ? t('switchToRegister') : t('switchToLogin')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
