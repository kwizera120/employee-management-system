import { useEffect, useMemo, useState } from 'react';
import { Calculator, PencilLine, Plus, Search } from 'lucide-react';
import api from '../api/axios';
import FloatingPanel from '../components/FloatingPanel';

const initialForm = {
  employee: '',
  department: '',
  grossSalary: '',
  totalDeduction: '',
  paymentDate: '',
};

function Salaries() {
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState('');
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [empSearch, setEmpSearch] = useState('');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [showEmpDropdown, setShowEmpDropdown] = useState(false);

  const loadData = async () => {
    const [employeeResponse, departmentResponse, salaryResponse] = await Promise.all([
      api.get('/employees'),
      api.get('/departments'),
      api.get('/salaries'),
    ]);

    setEmployees(employeeResponse.data);
    setDepartments(departmentResponse.data);
    setSalaries(salaryResponse.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEmployeeChange = (employeeId) => {
    const employee = employees.find((item) => item._id === employeeId);
    const department = departments.find((item) => item._id === employee?.department?._id);

    setForm((current) => ({
      ...current,
      employee: employeeId,
      department: department?._id || '',
      grossSalary: department?.grossSalary || '',
      totalDeduction: department?.totalDeduction || '',
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId('');
  };

  const netPreview = useMemo(() => {
    const gross = Number(form.grossSalary) || 0;
    const deduction = Number(form.totalDeduction) || 0;
    return gross - deduction;
  }, [form.grossSalary, form.totalDeduction]);

  const monthStatus = useMemo(() => {
    if (!form.paymentDate) return null;
    const selectedDate = new Date(form.paymentDate);
    selectedDate.setHours(0, 0, 0, 0);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate > today) return 'future';
    if (selectedDate < today) return 'past';
    return 'current';
  }, [form.paymentDate]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (netPreview < 0) {
      setMessage('Error: Deductions cannot exceed Gross Salary.');
      return;
    }

    if (monthStatus === 'future') {
      setMessage('Error: You cannot record payments for future dates.');
      return;
    }

    try {
      if (editingId) {
        await api.put(`/salaries/${editingId}`, form);
        setMessage('Salary record updated.');
      } else {
        await api.post('/salaries', form);
        setMessage('Salary record saved.');
      }

      resetForm();
      setShowForm(false);
      loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to save salary record.');
    }
  };

  const startEdit = (salary) => {
    setEditingId(salary._id);
    setShowForm(true);
    setForm({
      employee: salary.employee?._id || '',
      department: salary.department?._id || '',
      grossSalary: salary.grossSalary,
      totalDeduction: salary.totalDeduction,
      paymentDate: salary.paymentDate ? new Date(salary.paymentDate).toISOString().split('T')[0] : '',
    });
  };

  const removeSalary = async (id) => {
    const confirmed = window.confirm('Delete this salary record? This action cannot be undone.');
    if (!confirmed) {
      return;
    }

    await api.delete(`/salaries/${id}`);
    setMessage('Salary record deleted.');
    if (editingId === id) {
      resetForm();
    }
    loadData();
  };

  const filteredSalaries = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    if (!keyword) {
      return salaries;
    }

    return salaries.filter((salary) =>
      [
        salary.employee?.firstName,
        salary.employee?.lastName,
        salary.department?.departmentName,
        salary.paymentDate ? new Date(salary.paymentDate).toLocaleDateString() : '',
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(keyword))
    );
  }, [salaries, search]);

  const filteredEmployeesForSelect = useMemo(() => {
    const keyword = empSearch.toLowerCase().trim();
    if (!keyword) return employees;
    return employees.filter((emp) =>
      `${emp.firstName} ${emp.lastName} ${emp.employeeNumber}`.toLowerCase().includes(keyword)
    );
  }, [employees, empSearch]);

  const selectedEmployeeName = useMemo(() => {
    const emp = employees.find((e) => e._id === form.employee);
    return emp ? `${emp.firstName} ${emp.lastName} (${emp.employeeNumber})` : '';
  }, [employees, form.employee]);

  const stats = useMemo(
    () => [
      { label: 'Payroll Records', value: salaries.length },
      { label: 'Visible Records', value: filteredSalaries.length },
      { label: 'Current Net Preview', value: `${netPreview.toLocaleString()} RWF` },
    ],
    [salaries, filteredSalaries, netPreview]
  );

  return (
    <section className="space-y-8">
      <div className="rounded-3xl border border-primary/10 bg-primary text-secondary p-8 sm:p-10 shadow-lg">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.4em] font-bold opacity-70">Salary Workspace</p>
            <h2 className="mt-4 text-4xl font-black tracking-tight">Precision Payroll Management</h2>
            <p className="mt-4 text-base leading-relaxed opacity-80">
              Select the employee, confirm department salary values, and let the system compute the net salary before you save.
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
            <h3 className="text-xl font-bold text-primary">Salary Records</h3>
            <p className="mt-1 text-sm text-primary/60 font-medium">Search by employee, department, or payment month.</p>
          </div>
          <div className="flex w-full max-w-2xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
            <label className="relative block w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary/40" size={18} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search salary records"
                className="w-full rounded-xl border-2 border-primary/10 bg-secondary/50 py-3 pl-12 pr-4 text-primary outline-none placeholder:text-primary/30 focus:border-primary transition-all"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setMessage('');
                setShowForm(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-secondary transition hover:bg-primary/90 active:scale-95 shadow-md"
            >
              <Plus size={18} />
              Add Salary
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="bg-primary/5 text-primary font-bold uppercase tracking-wider text-[10px]">
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Gross</th>
                <th className="px-6 py-4">Deduction</th>
                <th className="px-6 py-4">Net</th>
                <th className="px-6 py-4">Payment Date</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-primary/5">
              {filteredSalaries.length ? (
                filteredSalaries.map((salary) => (
                  <tr key={salary._id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-primary">{salary.employee?.firstName} {salary.employee?.lastName}</td>
                    <td className="px-6 py-4 font-medium text-primary/80">{salary.department?.departmentName}</td>
                    <td className="px-6 py-4 font-medium text-primary/70">{salary.grossSalary.toLocaleString()} RWF</td>
                    <td className="px-6 py-4 font-medium text-primary/60">{salary.totalDeduction.toLocaleString()} RWF</td>
                    <td className="px-6 py-4 font-black text-primary">{salary.netSalary.toLocaleString()} RWF</td>
                    <td className="px-6 py-4 font-medium text-primary/50">
                      {salary.paymentDate ? new Date(salary.paymentDate).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button type="button" onClick={() => startEdit(salary)} className="rounded-lg border border-primary/10 bg-primary/5 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-primary hover:text-secondary transition-all active:scale-95">
                          Edit
                        </button>
                        <button type="button" onClick={() => removeSalary(salary._id)} className="rounded-lg border border-red-100 bg-red-50 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-red-600 hover:bg-red-600 hover:text-white transition-all active:scale-95">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-primary/40 font-medium">
                    No salary records match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {message ? (
        <p className={`rounded-xl px-6 py-4 text-sm font-bold shadow-sm ${message.includes('success') || message.includes('saved') || message.includes('updated') ? 'bg-primary text-secondary' : 'bg-red-50 text-red-600 border border-red-100'}`}>
          {message}
        </p>
      ) : null}

      <FloatingPanel
        open={showForm}
        title={editingId ? 'Update salary record' : 'Create salary record'}
        subtitle="Salary Form"
        accentClass="bg-primary"
        onClose={() => {
          setShowForm(false);
          resetForm();
        }}
      >
        <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-2">
          <div className="relative md:col-span-2">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-primary/60">Employee Selection</span>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-primary/40" size={18} />
              <input
                type="search"
                placeholder="Search by name or employee number..."
                className="w-full rounded-xl border-2 border-primary/10 bg-secondary/50 py-3 pl-12 pr-4 text-primary outline-none focus:border-primary transition-all"
                value={showEmpDropdown ? empSearch : selectedEmployeeName}
                onFocus={() => {
                  setShowEmpDropdown(true);
                  setEmpSearch('');
                }}
                onChange={(e) => setEmpSearch(e.target.value)}
              />
            </div>
            
            {showEmpDropdown && (
              <div className="absolute z-50 mt-2 max-h-60 w-full overflow-y-auto rounded-xl border-2 border-primary bg-white shadow-xl">
                {filteredEmployeesForSelect.length > 0 ? (
                  filteredEmployeesForSelect.map((emp) => (
                    <button
                      key={emp._id}
                      type="button"
                      className="flex w-full flex-col px-6 py-3 text-left hover:bg-primary/5 transition-colors border-b border-primary/5 last:border-0"
                      onClick={() => {
                        handleEmployeeChange(emp._id);
                        setShowEmpDropdown(false);
                        setEmpSearch('');
                      }}
                    >
                      <span className="font-bold text-primary">{emp.firstName} {emp.lastName}</span>
                      <span className="text-[10px] uppercase font-black text-primary/40 tracking-widest">{emp.employeeNumber} — {emp.department?.departmentName}</span>
                    </button>
                  ))
                ) : (
                  <div className="px-6 py-8 text-center text-primary/40 font-bold italic">No matching employees found</div>
                )}
              </div>
            )}
          </div>

          <label className="block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-primary/60">Department</span>
            <select
              required
              value={form.department}
              onChange={(event) => setForm({ ...form, department: event.target.value })}
              className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none focus:border-primary/30 transition-all"
            >
              <option value="">Select department</option>
              {departments.map((department) => (
                <option key={department._id} value={department._id}>
                  {department.departmentName}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-primary/60">Payment Date</span>
            <input
              required
              type="date"
              value={form.paymentDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(event) => setForm({ ...form, paymentDate: event.target.value })}
              className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none focus:border-primary/30 transition-all"
            />
            {monthStatus === 'past' && (
              <p className="mt-2 text-[10px] font-bold text-amber-600 uppercase tracking-tighter italic">
                Notice: You are recording a payment for a past date.
              </p>
            )}
            {monthStatus === 'future' && (
              <p className="mt-2 text-[10px] font-bold text-red-600 uppercase tracking-tighter italic">
                Error: Future payments are not allowed.
              </p>
            )}
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-primary/60">Gross Salary</span>
            <input
              required
              type="number"
              value={form.grossSalary}
              onChange={(event) => setForm({ ...form, grossSalary: event.target.value })}
              className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none focus:border-primary/30 transition-all"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-primary/60">Total Deduction</span>
            <input
              required
              type="number"
              value={form.totalDeduction}
              onChange={(event) => setForm({ ...form, totalDeduction: event.target.value })}
              className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none focus:border-primary/30 transition-all"
            />
          </label>

          <div className={`md:col-span-2 rounded-2xl p-6 border flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between transition-colors ${netPreview < 0 ? 'bg-red-50 border-red-200' : 'bg-primary/5 border-primary/5'}`}>
            <div className="flex items-center gap-4">
              <div className={`rounded-xl p-3 text-secondary shadow-md ${netPreview < 0 ? 'bg-red-600' : 'bg-primary'}`}>
                <Calculator size={24} />
              </div>
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-widest leading-none mb-1 ${netPreview < 0 ? 'text-red-600' : 'text-primary/40'}`}>
                  {netPreview < 0 ? 'Error: Negative Net Pay' : 'Estimated Net Pay'}
                </p>
                <h4 className={`text-2xl font-black leading-none tracking-tight ${netPreview < 0 ? 'text-red-600' : 'text-primary'}`}>
                  {netPreview.toLocaleString()} RWF
                </h4>
              </div>
            </div>
            <button
              type="submit"
              disabled={netPreview < 0 || monthStatus === 'future'}
              className="rounded-xl bg-primary px-10 py-4 text-sm font-black text-secondary transition hover:bg-primary/90 active:scale-95 shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {editingId ? <PencilLine size={18} /> : <Plus size={18} />}
              {editingId ? 'Update Salary' : 'Create Salary'}
            </button>
          </div>
        </form>
      </FloatingPanel>
    </section>
  );
}

export default Salaries;
