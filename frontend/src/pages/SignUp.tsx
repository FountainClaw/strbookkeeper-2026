import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '@/lib/api';

export default function SignUp() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [agree, setAgree] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = 'Name is required';
    if (!email.trim()) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Invalid email address';
    if (!password) errors.password = 'Password is required';
    else if (password.length < 8) errors.password = 'Password must be at least 8 characters';
    if (password !== confirm) errors.confirm = 'Passwords do not match';
    if (!agree) errors.agree = 'You must agree to the Terms of Service';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await auth.signup({ name: name.trim(), email: email.trim(), password });
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 pt-16 pb-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-xl font-bold font-sans text-primary-500">STR Bookkeeper</h1>
          <p className="text-sm font-normal text-text-secondary mt-1">Start your 14-day free trial</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="text-xs font-normal font-sans text-semantic-expense bg-semantic-expense/5 border border-semantic-expense/20 rounded-2 p-3">
              {error}
            </div>
          )}

          <div>
            <label className="text-sm font-medium font-sans text-text-primary block mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className={`w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 rounded-2 placeholder:text-text-tertiary focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition-all duration-150 ${
                fieldErrors.name ? 'border-semantic-expense ring-1 ring-semantic-expense/20' : 'border-surface-200'
              }`}
            />
            {fieldErrors.name && (
              <p className="text-xs font-normal font-sans text-semantic-expense mt-1">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium font-sans text-text-primary block mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={`w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 rounded-2 placeholder:text-text-tertiary focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition-all duration-150 ${
                fieldErrors.email ? 'border-semantic-expense ring-1 ring-semantic-expense/20' : 'border-surface-200'
              }`}
            />
            {fieldErrors.email && (
              <p className="text-xs font-normal font-sans text-semantic-expense mt-1">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium font-sans text-text-primary block mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className={`w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 rounded-2 placeholder:text-text-tertiary focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition-all duration-150 ${
                fieldErrors.password ? 'border-semantic-expense ring-1 ring-semantic-expense/20' : 'border-surface-200'
              }`}
            />
            {fieldErrors.password && (
              <p className="text-xs font-normal font-sans text-semantic-expense mt-1">{fieldErrors.password}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium font-sans text-text-primary block mb-1">Confirm Password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter your password"
              className={`w-full h-10 px-3 text-sm font-normal font-sans text-text-primary bg-surface-100 border-2 rounded-2 placeholder:text-text-tertiary focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition-all duration-150 ${
                fieldErrors.confirm ? 'border-semantic-expense ring-1 ring-semantic-expense/20' : 'border-surface-200'
              }`}
            />
            {fieldErrors.confirm && (
              <p className="text-xs font-normal font-sans text-semantic-expense mt-1">{fieldErrors.confirm}</p>
            )}
          </div>

          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-0.5"
              id="agree"
            />
            <label htmlFor="agree" className="text-xs font-normal text-text-secondary font-sans">
              I agree to the Terms of Service and Privacy Policy. STR Bookkeeper is bookkeeping software,
              not a tax preparer.
            </label>
          </div>
          {fieldErrors.agree && (
            <p className="text-xs font-normal font-sans text-semantic-expense -mt-2">{fieldErrors.agree}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 text-sm font-semibold font-sans text-text-inverse bg-primary-500 rounded-2 hover:bg-primary-600 disabled:bg-primary-200 disabled:text-white/60 disabled:cursor-not-allowed transition-all duration-150 flex items-center justify-center"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="text-sm font-normal text-text-secondary text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-text-link hover:underline font-medium">Log in</Link>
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
