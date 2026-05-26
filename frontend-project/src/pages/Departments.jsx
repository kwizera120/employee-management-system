import { useEffect, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import api from '../api/axios';
import FloatingPanel from '../components/FloatingPanel';

const initialForm = {
  departmentCode: '',
  departmentName: '',
  grossSalary: '',
  totalDeduction: '',
};

function Departments() {
  const [form, setForm] = useState(initialForm);
  const [departments, setDepartments] = useState([]);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const loadDepartments = async () => {
    const response = await api.get('/departments');
    setDepartments(response.data);
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (Number(form.totalDeduction) > Number(form.grossSalary)) {
      setMessage('Error: Total deduction must not be greater than gross salary.');
      return;
    }

    try {
      await api.post('/departments', form);
      setForm(initialForm);
      setMessage('Department saved successfully.');
      setShowForm(false);
      loadDepartments();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to save department.');
    }
  };

  const stats = useMemo(() => {
    const totalGross = departments.reduce((sum, department) => sum + department.grossSalary, 0);
    const highest = departments.reduce(
      (best, department) => (department.grossSalary > best.grossSalary ? department : best),
      departments[0] || { departmentName: '-', grossSalary: 0 }
    );

    return [
      { label: 'Departments', value: departments.length },
      { label: 'Average Gross Salary', value: departments.length ? `${Math.round(totalGross / departments.length).toLocaleString()} RWF` : '0 RWF' },
      { label: 'Top Salary Band', value: highest.departmentName || '-' },
    ];
  }, [departments]);

  const filteredDepartments = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    if (!keyword) {
      return departments;
    }

    return departments.filter((department) =>
      [department.departmentCode, department.departmentName]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(keyword))
    );
  }, [departments, search]);

  return (
    <section className="space-y-8">
      <div className="rounded-3xl border border-primary/10 bg-primary text-secondary p-8 sm:p-10 shadow-lg">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.4em] font-bold opacity-70">Department Setup</p>
            <h2 className="mt-4 text-4xl font-black tracking-tight">Build a Clean Structure</h2>
            <p className="mt-4 text-base leading-relaxed opacity-80">
              Define department codes, names, gross salaries, and deductions so payroll entries are faster and more consistent.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <article key={stat.label} className="rounded-2xl border border-secondary/10 bg-secondary/10 px-6 py-5">
                <p className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-60">{stat.label}</p>
                <h3 className="mt-2 text-xl font-black">{stat.value}</h3>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border-2 border-primary bg-white shadow-sm">
        <div className="flex flex-col gap-6 border-b-2 border-primary px-6 py-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-xl font-bold text-primary">Department Records</h3>
            <p className="mt-1 text-sm text-primary/60 font-medium">Review department codes, salary bands, and deduction values.</p>
          </div>
          <div className="flex w-full max-w-2xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
            <label className="relative block w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary/40" size={18} />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search departments"
                className="w-full rounded-xl border-2 border-primary/10 bg-secondary/50 py-3 pl-12 pr-4 text-primary outline-none focus:border-primary transition-all"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setMessage('');
                setShowForm(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-secondary transition hover:bg-primary/90 active:scale-95 shadow-md"
            >
              <Plus size={18} />
              Add Department
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="bg-primary/5 text-primary font-bold uppercase tracking-wider text-[10px]">
                <th className="px-6 py-4">Code</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Gross Salary</th>
                <th className="px-6 py-4">Deduction</th>
                <th className="px-6 py-4">Estimated Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/5">
              {filteredDepartments.length ? (
                filteredDepartments.map((department) => (
                  <tr key={department._id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-primary">{department.departmentCode}</td>
                    <td className="px-6 py-4 font-medium text-primary/80">{department.departmentName}</td>
                    <td className="px-6 py-4 font-medium text-primary/70">{department.grossSalary.toLocaleString()} RWF</td>
                    <td className="px-6 py-4 font-medium text-primary/60">{department.totalDeduction.toLocaleString()} RWF</td>
                    <td className="px-6 py-4">
                      <span className="font-black text-primary">
                        {(department.grossSalary - department.totalDeduction).toLocaleString()} RWF
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-primary/40 font-medium">
                    No departments match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {message ? (
        <p className={`rounded-xl px-6 py-4 text-sm font-bold shadow-sm ${message.includes('success') ? 'bg-primary text-secondary' : 'bg-red-50 text-red-600 border border-red-100'}`}>
          {message}
        </p>
      ) : null}

      <FloatingPanel
        open={showForm}
        title="Add payroll department data"
        subtitle="Department Form"
        accentClass="bg-primary"
        onClose={() => setShowForm(false)}
      >
        <form onSubmit={handleSubmit} className="grid gap-6">
          {message ? (
            <p className={`rounded-xl px-4 py-3 text-xs font-bold shadow-sm ${message.includes('success') ? 'bg-primary text-secondary' : 'bg-red-50 text-red-600 border border-red-100'}`}>
              {message}
            </p>
          ) : null}
          {[
            ['departmentCode', 'Department Code', 'Example: CW'],
            ['departmentName', 'Department Name', 'Example: Carwash'],
            ['grossSalary', 'Gross Salary', 'Example: 300000'],
            ['totalDeduction', 'Total Deduction', 'Example: 20000'],
          ].map(([key, label, placeholder]) => {
            const isDisabled = key === 'totalDeduction' && !form.grossSalary;
            
            return (
              <label key={key} className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-primary/60">
                  {label} {isDisabled && '(Fill Gross Salary First)'}
                </span>
                <input
                  required
                  disabled={isDisabled}
                  value={form[key]}
                  onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                  placeholder={placeholder}
                  className={`w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none placeholder:text-primary/20 focus:border-primary/30 transition-all ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </label>
            );
          })}

          <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-primary/40 font-medium max-w-xs">These values are reused during salary creation to reduce manual entry.</p>
            <button
              type="submit"
              className="rounded-xl bg-primary px-8 py-3 text-sm font-black text-secondary transition hover:bg-primary/90 active:scale-95 shadow-md"
            >
              Save Department
            </button>
          </div>
        </form>
      </FloatingPanel>
    </section>
  );
}

export default Departments;
