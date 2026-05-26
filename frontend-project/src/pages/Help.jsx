import { BookOpen, CheckCircle2, ShieldCheck, Users } from 'lucide-react';

function Help() {
  const guides = [
    {
      title: 'Getting Started',
      icon: BookOpen,
      steps: [
        'Register your professional HR account to start a fresh payroll feed.',
        'Navigate to Departments to define your organizational structure.',
        'Add Employees and link them to their respective departments.',
      ],
    },
    {
      title: 'Department Setup',
      icon: ShieldCheck,
      steps: [
        'Gross Salary must be entered before Total Deductions.',
        'The system prevents deductions that exceed the base salary.',
        'Department codes are unique to your account.',
      ],
    },
    {
      title: 'Payroll Processing',
      icon: Users,
      steps: [
        'Select an employee to automatically load their department salary scale.',
        'Choose a payment date (Future dates are strictly prohibited).',
        'Record back-payments for past months when necessary.',
      ],
    },
    {
      title: 'Security & Reports',
      icon: CheckCircle2,
      steps: [
        'Your data is isolated and secured using JWT tokens.',
        'Generate monthly reports to track total net salary distributions.',
        'Search and filter records by name, date, or department instantly.',
      ],
    },
  ];

  return (
    <section className="space-y-8">
      <div className="rounded-3xl border-2 border-primary bg-primary text-secondary p-8 sm:p-10 shadow-lg">
        <p className="text-xs uppercase tracking-[0.4em] font-bold opacity-70">Knowledge Base</p>
        <h2 className="mt-4 text-4xl font-black tracking-tight">Help Center</h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed opacity-80">
          Everything you need to know about managing your SmartPark payroll system efficiently and securely.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {guides.map((guide) => (
          <article key={guide.title} className="rounded-2xl border-2 border-primary bg-white p-8 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className="rounded-xl bg-primary/5 p-3 text-primary border-2 border-primary/10">
                <guide.icon size={24} />
              </div>
              <h3 className="text-2xl font-black text-primary tracking-tight">{guide.title}</h3>
            </div>
            <ul className="space-y-4">
              {guide.steps.map((step, index) => (
                <li key={index} className="flex gap-3 text-sm font-medium text-primary/70 leading-relaxed">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-secondary">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="rounded-2xl border-2 border-primary bg-primary/5 p-8 text-center">
        <h4 className="text-lg font-black text-primary uppercase tracking-wider">Need further assistance?</h4>
        <p className="mt-2 text-sm font-medium text-primary/60">Contact the Rubavu District IT Support team for system-level inquiries.</p>
      </div>
    </section>
  );
}

export default Help;
