import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Logo from '../components/Logo';

function Register({ setIsAuthenticated, setUser }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    role: 'Human Resource',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/register', {
        username: form.username,
        password: form.password,
        role: form.role,
      });

      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      setIsAuthenticated(true);
      setUser(response.data.user);
      navigate('/employees');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10 bg-secondary">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border-4 border-primary bg-white shadow-2xl">
        <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
          <section className="bg-primary p-8 sm:p-12 relative overflow-hidden flex flex-col justify-center text-secondary">
            <div className="relative z-10">
              <Logo to="/" />
              <p className="mt-8 text-xs uppercase tracking-[0.4em] font-bold opacity-60">Create Account</p>
              <h2 className="mt-4 max-w-lg text-4xl font-black leading-tight sm:text-5xl tracking-tight">
                Register a Payroll Operator.
              </h2>
              <p className="mt-6 max-w-xl text-base leading-relaxed opacity-80">
                Add a new session-based user so payroll staff can access employee records, salary processing, and monthly reports.
              </p>
            </div>
            {/* Subtle decorative element */}
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-secondary/5 rounded-full blur-3xl"></div>
          </section>

          <section className="p-8 sm:p-12 flex flex-col justify-center">
            <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-primary/40">New User</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-primary">Register Account</h1>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-primary/40">Username</span>
                <input
                  required
                  className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none placeholder:text-primary/20 focus:border-primary/30 transition-all"
                  value={form.username}
                  onChange={(event) => setForm({ ...form, username: event.target.value })}
                  placeholder="Choose username"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-primary/40">Role</span>
                <input
                  className="w-full rounded-xl border-2 border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none placeholder:text-primary/20 focus:border-primary/30 transition-all"
                  value={form.role}
                  onChange={(event) => setForm({ ...form, role: event.target.value })}
                  placeholder="Human Resource"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-primary/40">Password</span>
                <input
                  required
                  type="password"
                  className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none placeholder:text-primary/20 focus:border-primary/30 transition-all"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  placeholder="Create password"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-primary/40">Confirm Password</span>
                <input
                  required
                  type="password"
                  className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none placeholder:text-primary/20 focus:border-primary/30 transition-all"
                  value={form.confirmPassword}
                  onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
                  placeholder="Confirm password"
                />
              </label>

              {error ? (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-600 border border-red-100">{error}</p>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-primary px-4 py-4 text-sm font-black text-secondary transition hover:bg-primary/90 active:scale-[0.98] shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-primary/5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-primary/40">Already have an account?</span>
                <Link to="/login" className="text-xs font-bold text-primary hover:underline">
                  Login here
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Register;
