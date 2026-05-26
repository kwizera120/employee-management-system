import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, BriefcaseBusiness, CreditCard, FileBarChart2, Users } from 'lucide-react';
import Logo from '../components/Logo';

const features = [
  {
    icon: Users,
    title: 'Employee Records',
    text: 'Store staff details clearly with department assignment and payroll-ready data.',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Department Setup',
    text: 'Define salary structures and deductions once for more accurate payroll handling.',
  },
  {
    icon: CreditCard,
    title: 'Salary Processing',
    text: 'Create, update, and review monthly payroll entries with guided workflows.',
  },
  {
    icon: FileBarChart2,
    title: 'Monthly Reports',
    text: 'Track payroll totals and generate readable monthly employee payroll views.',
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-secondary text-primary">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-8 sm:px-6 lg:px-8">
        <Logo to="/" />
        <div className="flex items-center gap-4">
          <Link to="/login" className="rounded-xl border border-primary/10 px-6 py-2 text-sm font-bold text-primary/60 transition hover:bg-primary/5">
            Login
          </Link>
          <Link to="/register" className="rounded-xl bg-primary px-6 py-2 text-sm font-black text-secondary transition hover:bg-primary/90 shadow-md">
            Register
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <section className="grid gap-12 overflow-hidden rounded-[2.5rem] border border-primary/10 bg-white px-8 py-10 shadow-2xl lg:grid-cols-[1.05fr_0.95fr] lg:px-12 lg:py-16">
          <div className="flex flex-col justify-center">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/5 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-primary/60 border border-primary/10">
              <BadgeCheck size={14} />
              Payroll system for SmartPark, Rubavu District
            </div>
            <h1 className="mt-8 max-w-3xl text-4xl font-black leading-tight text-primary sm:text-6xl tracking-tight">
              Professional Payroll for Modern Teams.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-primary/60 font-medium">
              SmartPark EPMS helps human resource teams register employees, manage departments, process salaries, and review monthly payroll reports through a cleaner and easier workflow.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-primary px-8 py-4 text-sm font-black text-secondary transition hover:bg-primary/90 shadow-xl active:scale-95"
              >
                Access the system
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-xl border border-primary/10 bg-secondary/50 px-8 py-4 text-sm font-bold text-primary transition hover:bg-primary/5 active:scale-95"
              >
                Create an account
              </Link>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-2xl border border-primary/5 bg-primary/5 p-6 transition-all hover:bg-primary hover:text-secondary group">
                <div className="inline-flex rounded-xl bg-primary p-3 text-secondary shadow-md group-hover:bg-secondary group-hover:text-primary transition-colors">
                  <Icon size={20} />
                </div>
                <h2 className="mt-6 text-xl font-black tracking-tight">{title}</h2>
                <p className="mt-3 text-sm leading-relaxed opacity-60 font-medium group-hover:opacity-80">{text}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Landing;
