import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase.js';

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) navigate('/admin', { replace: true });
    });
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      console.error('Admin login failed:', error);
      setErrorMessage(error.message || 'Unable to log in. Please check your details and try again.');
      setIsLoading(false);
      return;
    }

    navigate('/admin', { replace: true });
  };

  return (
    <main className="admin-login-page">
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <div className="admin-login-brand">
          <img src="/images/naturals-logo.png" alt="Naturals" />
          <span>Salon administration</span>
        </div>
        <div className="admin-login-heading">
          <h1 id="admin-login-title">Admin Login</h1>
          <p>Sign in to manage Naturals salon activity.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="adminEmail">Email</label>
          <input
            id="adminEmail"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="adminPassword">Password</label>
          <div className="admin-password-field">
            <input
              id="adminPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.4A10.8 10.8 0 0 1 12 4c5.5 0 9 6 9 6a17.7 17.7 0 0 1-2.4 3.2M6.2 6.2C4.2 7.6 3 10 3 10s3.5 6 9 6a9.8 9.8 0 0 0 3-.5" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" /><circle cx="12" cy="12" r="2.5" /></svg>
              )}
            </button>
          </div>

          {errorMessage && <p className="admin-login-error" role="alert">{errorMessage}</p>}

          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Logging in…' : 'Login'}
          </button>
        </form>
      </section>
    </main>
  );
}

export default AdminLogin;
