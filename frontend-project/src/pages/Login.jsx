import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Logo from '../components/Logo';

function Login({ setIsAuthenticated, setUser }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: 'hradmin', password: 'password123' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', form);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      setIsAuthenticated(true);
      setUser(response.data.user);
      navigate('/employees');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10 bg-secondary">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border-4 border-primary bg-white shadow-2xl">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
          <section className="bg-primary p-8 sm:p-12 relative overflow-hidden flex flex-col justify-center">
            <div className="relative z-10">
              <Logo to="/" />
              <p className="mt-8 text-xs uppercase tracking-[0.4em] font-bold text-secondary/60">Rubavu District</p>
              <h2 className="mt-4 max-w-lg text-4xl font-black leading-tight text-secondary sm:text-5xl tracking-tight">
                Streamlined Payroll for Service Teams.
              </h2>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-secondary/80">
                Record employee details, manage salary processing, and generate monthly payroll reports from one professional dashboard.
              </p>
            </div>
            {/* Subtle decorative element */}
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-secondary/5 rounded-full blur-3xl"></div>
          </section>

          <section className="p-8 sm:p-12 flex flex-col justify-center">
            <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-primary/40">Session Login</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-primary">Human Resource Access</h1>
            <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/5">
              <p className="text-xs text-primary/60 font-medium">
                Default: <span className="font-bold text-primary">hradmin</span> / <span className="font-bold text-primary">password123</span>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-10 space-y-6">
              <label className="block">
                <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-primary/40">Username</span>
                <input
                  className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none ring-0 placeholder:text-primary/20 focus:border-primary/30 transition-all"
                  value={form.username}
                  onChange={(event) => setForm({ ...form, username: event.target.value })}
                  placeholder="Enter username"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-primary/40">Password</span>
                <input
                  type="password"
                  className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none placeholder:text-primary/20 focus:border-primary/30 transition-all"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  placeholder="Enter password"
                />
              </label>

              {error ? (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-600 border border-red-100">{error}</p>
              ) : null}

              <div className="flex justify-end">
                <Link to="/forgot-password" size="sm" className="text-xs font-bold text-primary/60 hover:text-primary transition-colors">
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-primary px-4 py-4 text-sm font-black text-secondary transition hover:bg-primary/90 active:scale-[0.98] shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? 'Signing in...' : 'Login to Dashboard'}
              </button>
            </form>

            <div className="mt-10 pt-6 border-t border-primary/5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-primary/40">Need an account?</span>
                <Link to="/register" className="text-xs font-bold text-primary hover:underline">
                  Register here
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Login;
