
import { useState } from 'react';
import { loginAdmin } from '../../services/adminAuth';
import './AdminLogin.css';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();

    setError('');
    setLoading(true);

    try {
      await loginAdmin(email, password);
      // App.tsx will detect the authenticated admin.
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Login failed. Please try again.';

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleLogin}>
        <div className="login-logo">A</div>

        <h1>AquaPure</h1>
        <p className="login-subtitle">
          Administrator Portal
        </p>

        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && (
          <p className="login-error">{error}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Checking...' : 'Login to Dashboard'}
        </button>

        <p className="login-footer">
          Secure administrator access
        </p>
      </form>
    </div>
  );
}
