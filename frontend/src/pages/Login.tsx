import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '@/lib/api';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required');
      return;
    }

    setLoading(true);
    try {
      const res = await auth.login({ email: email.trim(), password });
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 pt-16 pb-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-xl font-bold font-sans text-primary-500">STR Bookkeeper</h1>
          <p className="text-sm font-normal text-text-secondary mt-1">Welcome back</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="text-xs font-normal font-sans text-semantic-expense bg-semantic-expense/5 border border-semantic-expense/20 rounded-2 p-3">
              {error}
            </div>
          )}

          <div>
            <label className="text-sm font-medium font-sans text-text-primary block mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 placeholder:text-text-tertiary focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition-all duration-150"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium font-sans text-text-primary">Password</label>
              <button type="button" className="text-xs font-medium text-text-link hover:underline font-sans">
                Forgot password?
              </button>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 border-surface-200 rounded-2 placeholder:text-text-tertiary focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition-all duration-150"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 disabled:bg-primary-200 disabled:text-white/60 disabled:cursor-not-allowed transition-all duration-150 flex items-center justify-center"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <p className="text-sm font-normal text-text-secondary text-center mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="text-text-link hover:underline font-medium">Start free trial</Link>
        </p>
      </div>

      <footer className="mt-12">
        <p className="text-xs font-normal text-text-tertiary text-center max-w-sm">
          STR Bookkeeper is bookkeeping software, not tax preparation software.
        </p>
      </footer>
    </div>
  );
}
