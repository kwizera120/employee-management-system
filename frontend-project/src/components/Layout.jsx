import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BriefcaseBusiness,
  CreditCard,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import api from '../api/axios';
import Logo from './Logo';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/departments', label: 'Departments', icon: BriefcaseBusiness },
  { to: '/salaries', label: 'Salaries', icon: CreditCard },
  { to: '/reports', label: 'Reports', icon: FileBarChart2 },
];

function Layout({ children, isAuthenticated, setIsAuthenticated, user }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout request failed', error);
    } finally {
      localStorage.removeItem('token');
      setIsAuthenticated(false);
      navigate('/login');
    }
  };

  if (!isAuthenticated) {
    return <div className="min-h-screen bg-secondary text-primary">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-secondary text-primary font-sans">
      <header className="sticky top-0 z-40 bg-primary text-secondary shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg border border-secondary/20 p-2 text-secondary lg:hidden hover:bg-secondary/10 transition"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Logo to="/" compact />
          </div>

          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;

              return (
                <Link
                  key={to}
                  to={to}
                  title={label}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-secondary text-primary shadow-sm'
                      : 'text-secondary/80 hover:bg-secondary/10 hover:text-secondary'
                  }`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/10 border border-secondary/10">
              <UserCircle2 size={18} className="text-secondary/70" />
              <span className="text-sm font-medium text-secondary">{user?.username}</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg bg-secondary text-primary px-4 py-2 text-sm font-bold transition hover:bg-secondary/90 active:scale-95 shadow-sm"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className={`${open ? 'block' : 'hidden'} border-t border-secondary/10 lg:hidden bg-primary`}>
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 space-y-4">
            <nav className="grid gap-2">
              {navItems.map(({ to, label, icon: Icon }) => {
                const active = location.pathname === to;

                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setOpen(false)}
                    className={`inline-flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                      active ? 'bg-secondary text-primary shadow-sm' : 'text-secondary/80 hover:bg-secondary/10'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-secondary/10 flex flex-col gap-3">
              <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-secondary/10 text-secondary">
                <UserCircle2 size={18} />
                <span className="text-sm font-medium">{user?.username}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 rounded-lg bg-secondary text-primary px-4 py-3 text-sm font-bold transition hover:bg-secondary/90 active:scale-95 shadow-sm"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {children}
      </main>

      <footer className="mt-auto bg-white border-t-4 border-primary/10 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div>
              <Logo compact />
              <p className="mt-4 text-xs font-medium text-primary/40 max-w-xs leading-relaxed">
                SmartPark EPMS is a professional payroll management solution designed for Rubavu District's modern workforce.
              </p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-10">
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary mb-4">Quick Links</h4>
                <ul className="space-y-2">
                  <li><Link to="/employees" className="text-xs font-bold text-primary/60 hover:text-primary transition-colors">Employees</Link></li>
                  <li><Link to="/salaries" className="text-xs font-bold text-primary/60 hover:text-primary transition-colors">Payroll</Link></li>
                  <li><Link to="/reports" className="text-xs font-bold text-primary/60 hover:text-primary transition-colors">Reports</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary mb-4">Support</h4>
                <ul className="space-y-2">
                  <li><Link to="/help" className="text-xs font-bold text-primary/60 hover:text-primary transition-colors">Help Center</Link></li>
                </ul>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary mb-4">System</h4>
                <p className="text-[10px] font-bold text-primary/40 uppercase">v2.1.0-JWT</p>
                <p className="mt-1 text-[10px] font-bold text-primary/40 uppercase">© 2026 SmartPark</p>
              </div>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t-2 border-primary/5 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-[10px] font-bold text-primary/30 uppercase tracking-[0.2em]">Designed for Excellence • Rubavu District</p>
            <div className="flex gap-6">
              <span className="text-[10px] font-bold text-primary/30 uppercase cursor-pointer hover:text-primary transition-colors">Privacy Policy</span>
              <span className="text-[10px] font-bold text-primary/30 uppercase cursor-pointer hover:text-primary transition-colors">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
