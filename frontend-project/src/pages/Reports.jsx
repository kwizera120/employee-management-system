import { useEffect, useMemo, useState } from 'react';
import { BarChart3, CalendarRange, Filter, Search } from 'lucide-react';
import api from '../api/axios';

function Reports() {
  const [summary, setSummary] = useState({
    departmentCount: 0,
    employeeCount: 0,
    salaryCount: 0,
    totalNetSalary: 0,
  });
  const [selectedMonth, setSelectedMonth] = useState('');
  const [reportRows, setReportRows] = useState([]);
  const [search, setSearch] = useState('');

  const loadSummary = async () => {
    const response = await api.get('/reports/summary');
    setSummary(response.data);
  };

  const loadPayroll = async (month = '') => {
    const response = await api.get('/reports/monthly-payroll', {
      params: month ? { month } : {},
    });
    setReportRows(response.data);
  };

  useEffect(() => {
    loadSummary();
    loadPayroll();
  }, []);

  const filteredRows = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    if (!keyword) return reportRows;
    return reportRows.filter((row) =>
      [row.firstName, row.lastName, row.position, row.department]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(keyword))
    );
  }, [reportRows, search]);

  const totalVisibleNetSalary = useMemo(
    () => filteredRows.reduce((sum, row) => sum + row.netSalary, 0),
    [filteredRows]
  );

  return (
    <section className="space-y-8">
      <div className="rounded-3xl border border-primary/10 bg-primary text-secondary p-8 sm:p-10 shadow-lg">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.4em] font-bold opacity-70">Payroll Reports</p>
            <h2 className="mt-4 text-4xl font-black tracking-tight">Financial Insights</h2>
            <p className="mt-4 text-base leading-relaxed opacity-80">
              Review payroll activity, track total net salary, and filter reports by payment month for faster decision-making.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['Departments', summary.departmentCount],
              ['Employees', summary.employeeCount],
              ['Payroll Records', summary.salaryCount],
              ['Net Salary Total', `${summary.totalNetSalary.toLocaleString()} RWF`],
            ].map(([label, value]) => (
              <article key={label} className="rounded-2xl border-2 border-secondary/20 bg-secondary/10 px-6 py-5">
                <p className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-60">{label}</p>
                <h3 className="mt-2 text-xl font-black">{value}</h3>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-primary/10 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between border-b border-primary/5 pb-8">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-primary p-3 text-secondary shadow-md">
              <BarChart3 size={24} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary/40 leading-none mb-1">Monthly Payroll</p>
              <h3 className="text-2xl font-black tracking-tight text-primary">Payroll Report</h3>
              <p className="text-sm text-primary/60 font-medium">Monthly breakdown</p>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <label className="block w-full sm:max-w-xs">
              <span className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-primary/40">
                <Search size={14} />
                Quick Search
              </span>
              <input
                type="search"
                placeholder="Name, position..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border-2 border-primary/10 bg-secondary/50 px-4 py-3 text-sm text-primary outline-none focus:border-primary transition-all"
              />
            </label>
            
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-primary/40">
                <CalendarRange size={14} />
                Filter month
              </span>
              <input
                type="month"
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
                className="rounded-xl border-2 border-primary/10 bg-secondary/50 px-4 py-3 text-sm text-primary outline-none focus:border-primary transition-all"
              />
            </label>
            <button
              type="button"
              onClick={() => loadPayroll(selectedMonth)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-secondary transition hover:bg-primary/90 active:scale-95 shadow-md"
            >
              <Filter size={18} />
              Apply Filter
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedMonth('');
                setSearch('');
                loadPayroll();
              }}
              className="rounded-xl border-2 border-primary/10 bg-secondary/50 px-6 py-3 text-sm font-bold text-primary transition hover:bg-primary/5 active:scale-95"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border-2 border-primary/10 bg-primary/5 p-6 flex flex-col justify-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary/40 mb-1">Visible payroll records</p>
            <h4 className="text-3xl font-black text-primary tracking-tight">{filteredRows.length}</h4>
          </div>
          <div className="rounded-2xl border-2 border-primary bg-primary p-6 flex flex-col justify-center text-secondary shadow-inner">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">Visible net salary total</p>
            <h4 className="text-3xl font-black tracking-tight">{totalVisibleNetSalary.toLocaleString()} RWF</h4>
          </div>
        </div>

        <div className="mt-8 overflow-x-auto rounded-xl border-2 border-primary/5">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="bg-primary/5 text-primary font-bold uppercase tracking-wider text-[10px] border-b-2 border-primary/10">
                <th className="px-6 py-4">Payment Date</th>
                <th className="px-6 py-4">First Name</th>
                <th className="px-6 py-4">Last Name</th>
                <th className="px-6 py-4">Position</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Net Salary</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-primary/5">
              {filteredRows.length ? (
                filteredRows.map((row) => (
                  <tr key={row.id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-primary/50">
                      {row.paymentDate ? new Date(row.paymentDate).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4 font-bold text-primary">{row.firstName}</td>
                    <td className="px-6 py-4 font-medium text-primary/80">{row.lastName}</td>
                    <td className="px-6 py-4 font-medium text-primary/70">{row.position}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-md bg-primary/5 text-[10px] font-bold text-primary/70 uppercase">{row.department}</span>
                    </td>
                    <td className="px-6 py-4 font-black text-primary">{row.netSalary.toLocaleString()} RWF</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-primary/40 font-medium">
                    No payroll records are available for the selected month.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default Reports;
