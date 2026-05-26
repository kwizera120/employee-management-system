import { useEffect, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import api from '../api/axios';
import FloatingPanel from '../components/FloatingPanel';

const initialForm = {
  employeeNumber: '',
  firstName: '',
  lastName: '',
  position: '',
  address: '',
  telephone: '',
  gender: 'Male',
  hiredDate: '',
  department: '',
};

function Employees() {
  const [form, setForm] = useState(initialForm);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const loadData = async () => {
    const [employeeResponse, departmentResponse] = await Promise.all([
      api.get('/employees'),
      api.get('/departments'),
    ]);

    setEmployees(employeeResponse.data);
    setDepartments(departmentResponse.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await api.post('/employees', form);
      setForm(initialForm);
      setMessage('Employee saved successfully.');
      setShowForm(false);
      loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to save employee.');
    }
  };

  const filteredEmployees = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    if (!keyword) {
      return employees;
    }

    return employees.filter((employee) =>
      [
        employee.employeeNumber,
        employee.firstName,
        employee.lastName,
        employee.position,
        employee.department?.departmentName,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(keyword))
    );
  }, [employees, search]);

  const stats = useMemo(
    () => [
      { label: 'Total Employees', value: employees.length },
      { label: 'Departments Linked', value: new Set(employees.map((employee) => employee.department?._id).filter(Boolean)).size },
      { label: 'Visible Results', value: filteredEmployees.length },
    ],
    [employees, filteredEmployees]
  );

  return (
    <section className="space-y-8">
      <div className="rounded-3xl border-2 border-primary bg-primary text-secondary p-8 sm:p-10 shadow-lg">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.4em] font-bold opacity-70">Employee Desk</p>
            <h2 className="mt-4 text-4xl font-black tracking-tight">Manage Employee Records</h2>
            <p className="mt-4 text-base leading-relaxed opacity-80">
              Register staff details, attach each employee to the right department, and keep payroll-ready records in one place.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <article key={stat.label} className="rounded-2xl border-2 border-secondary/20 bg-secondary/10 px-6 py-5">
                <p className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-60">{stat.label}</p>
                <h3 className="mt-2 text-2xl font-black">{stat.value}</h3>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border-2 border-primary bg-white shadow-sm">
        <div className="flex flex-col gap-6 border-b-2 border-primary px-6 py-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-xl font-bold text-primary">Employee Records</h3>
            <p className="mt-1 text-sm text-primary/60 font-medium">Search by number, name, position, or department.</p>
          </div>
          <div className="flex w-full max-w-2xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
            <label className="relative block w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary/40" size={18} />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search employees"
                className="w-full rounded-xl border-2 border-primary/10 bg-secondary/50 py-3 pl-12 pr-4 text-primary outline-none placeholder:text-primary/30 focus:border-primary transition-all"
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
              Add Employee
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="bg-primary/5 text-primary font-bold uppercase tracking-wider text-[10px] border-b-2 border-primary/10">
                <th className="px-6 py-4">Number</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Position</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Telephone</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-primary/5">
              {filteredEmployees.length ? (
                filteredEmployees.map((employee) => (
                  <tr key={employee._id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-primary">{employee.employeeNumber}</td>
                    <td className="px-6 py-4 font-medium text-primary/80">{employee.firstName} {employee.lastName}</td>
                    <td className="px-6 py-4 font-medium text-primary/70">{employee.position}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-md bg-primary/5 text-[10px] font-bold text-primary/70 uppercase">{employee.department?.departmentName}</span>
                    </td>
                    <td className="px-6 py-4 font-medium text-primary/60">{employee.telephone}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-primary/40 font-medium">
                    No employees match your search yet.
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
        title="Add a new employee"
        subtitle="Employee Form"
        accentClass="bg-primary"
        onClose={() => setShowForm(false)}
      >
        <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-2">
          {[
            ['firstName', 'First Name', 'Enter given name'],
            ['lastName', 'Last Name', 'Enter family name'],
            ['position', 'Position', 'Example: Cashier'],
            ['telephone', 'Telephone', 'Example: 078xxxxxxx'],
            ['address', 'Address', 'Street or area'],
          ].map(([key, label, placeholder]) => (
            <label key={key} className={`block ${key === 'address' ? 'md:col-span-2' : ''}`}>
              <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-primary/60">{label}</span>
              <input
                required
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                placeholder={placeholder}
                className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none placeholder:text-primary/20 focus:border-primary/30 transition-all"
              />
            </label>
          ))}

          <label className="block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-primary/60">Gender</span>
            <select
              value={form.gender}
              onChange={(event) => setForm({ ...form, gender: event.target.value })}
              className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none focus:border-primary/30 transition-all"
            >
              <option>Male</option>
              <option>Female</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-primary/60">Hired Date</span>
            <input
              type="date"
              required
              value={form.hiredDate}
              onChange={(event) => setForm({ ...form, hiredDate: event.target.value })}
              className="w-full rounded-xl border border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none focus:border-primary/30 transition-all"
            />
          </label>

          <label className="block md:col-span-2">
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
                  {department.departmentCode} - {department.departmentName}
                </option>
              ))}
            </select>
          </label>

          <div className="md:col-span-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pt-4">
            <p className="text-xs text-primary/40 font-medium max-w-xs">Complete the details once, then the record appears instantly in the employee table.</p>
            <button
              type="submit"
              className="rounded-xl bg-primary px-8 py-3 text-sm font-black text-secondary transition hover:bg-primary/90 active:scale-95 shadow-md"
            >
              Save Employee
            </button>
          </div>
        </form>
      </FloatingPanel>
    </section>
  );
}

export default Employees;
