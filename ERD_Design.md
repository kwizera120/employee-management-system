## SmartPark EPMS ERD Notes

The practical requires drawing the ERD on plain paper before using the computer. The structure implemented in this project is:

- `Department`
  - `departmentCode` (PK, unique)
  - `departmentName`
  - `grossSalary`
  - `totalDeduction`

- `Employee`
  - `employeeNumber` (PK, unique)
  - `firstName`
  - `lastName`
  - `position`
  - `address`
  - `telephone`
  - `gender`
  - `hiredDate`
  - `department` (FK -> `Department`)

- `Salary`
  - `_id` (PK in MongoDB)
  - `employee` (FK -> `Employee`)
  - `department` (FK -> `Department`)
  - `grossSalary`
  - `totalDeduction`
  - `netSalary`
  - `month`

Relationships:

- One `Department` has many `Employee` records.
- One `Department` has many `Salary` records.
- One `Employee` has many `Salary` records.
- One `Salary` belongs to one `Employee`.

Cardinality summary:

- `Department (1) ---- (M) Employee`
- `Department (1) ---- (M) Salary`
- `Employee (1) ---- (M) Salary`
