import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseBusiness, CreditCard, FileBarChart2, Users } from 'lucide-react';
import api from '../api/axios';

function Dashboard() {
  const [summary, setSummary] = useState({
    departmentCount: 0,
    employeeCount: 0,
    salaryCount: 0,
    totalNetSalary: 0,
  });
  const [employees, setEmployees] = useState([]);
  const [salaries, setSalaries] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      const [summaryResponse, employeeResponse, salaryResponse] = await Promise.all([
        api.get('/reports/summary'),
        api.get('/employees'),
        api.get('/salaries'),
      ]);

      setSummary(summaryResponse.data);
      setEmployees(employeeResponse.data.slice(0, 5));
      setSalaries(salaryResponse.data.slice(0, 5));
    };

    loadDashboard();
  }, []);

  const statCards = useMemo(
    () => [
      {
        label: 'Employees',
        value: summary.employeeCount,
        icon: Users,
        tone: 'bg-primary/5 text-primary',
        to: '/employees',
      },
      {
        label: 'Departments',
        value: summary.departmentCount,
        icon: BriefcaseBusiness,
        tone: 'bg-primary/5 text-primary',
        to: '/departments',
      },
      {
        label: 'Payroll Records',
        value: summary.salaryCount,
        icon: CreditCard,
        tone: 'bg-primary/5 text-primary',
        to: '/salaries',
      },
      {
        label: 'Net Salary Total',
        value: `${summary.totalNetSalary.toLocaleString()} RWF`,
        icon: FileBarChart2,
        tone: 'bg-primary/5 text-primary',
        to: '/reports',
      },
    ],
    [summary]
  );

  return (
    <section className="space-y-8">
      <div className="rounded-3xl border border-primary/10 bg-primary text-secondary p-8 sm:p-10 shadow-lg">
        <p className="text-xs uppercase tracking-[0.4em] font-bold opacity-70">SmartPark Dashboard</p>
        <h2 className="mt-4 text-4xl font-black tracking-tight">Management Dashboard</h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed opacity-80">
          Review the current state of employees, salary records, departments, and payroll totals before moving into detailed management pages.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, tone, to }) => (
          <Link key={label} to={to} className="group rounded-2xl border border-primary/10 bg-white p-6 transition-all duration-300 hover:shadow-xl hover:border-primary/20 hover:-translate-y-1">
            <div className={`inline-flex rounded-xl p-3 ${tone} group-hover:bg-primary group-hover:text-secondary transition-colors duration-300`}>
              <Icon size={20} />
            </div>
            <p className="mt-6 text-xs uppercase tracking-[0.2em] font-bold text-primary/60">{label}</p>
            <h3 className="mt-2 text-3xl font-black text-primary tracking-tight">{value}</h3>
          </Link>
        ))}
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm">
          <div className="border-b border-primary/10 px-6 py-5 flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold text-primary">Recent Employees</h3>
              <p className="mt-1 text-sm text-primary/60 font-medium">Latest staff records</p>
            </div>
            <Link to="/employees" className="text-xs font-bold uppercase tracking-wider text-primary hover:underline">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="bg-primary/5 text-primary font-bold uppercase tracking-wider text-[10px]">
                  <th className="px-6 py-4">Number</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Department</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {employees.length ? (
                  employees.map((employee) => (
                    <tr key={employee._id} className="hover:bg-primary/5 transition-colors">
                      <td className="px-6 py-4 font-bold text-primary">{employee.employeeNumber}</td>
                      <td className="px-6 py-4 font-medium text-primary/80">{employee.firstName} {employee.lastName}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 rounded-md bg-primary/5 text-[10px] font-bold text-primary/70 uppercase">{employee.department?.departmentName || '-'}</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="px-6 py-12 text-center text-primary/40 font-medium">
                      No employees stored yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm">
          <div className="border-b border-primary/10 px-6 py-5 flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold text-primary">Recent Salary Records</h3>
              <p className="mt-1 text-sm text-primary/60 font-medium">Most recent payroll entries</p>
            </div>
            <Link to="/salaries" className="text-xs font-bold uppercase tracking-wider text-primary hover:underline">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="bg-primary/5 text-primary font-bold uppercase tracking-wider text-[10px]">
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Month</th>
                  <th className="px-6 py-4">Net Salary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {salaries.length ? (
                  salaries.map((salary) => (
                    <tr key={salary._id} className="hover:bg-primary/5 transition-colors">
                      <td className="px-6 py-4 font-bold text-primary">
                        {salary.employee?.firstName} {salary.employee?.lastName}
                      </td>
                      <td className="px-6 py-4 font-medium text-primary/80">{salary.month}</td>
                      <td className="px-6 py-4">
                        <span className="font-black text-primary">{salary.netSalary.toLocaleString()} RWF</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="px-6 py-12 text-center text-primary/40 font-medium">
                      No salary records stored yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
