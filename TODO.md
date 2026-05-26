# TODO

## Completed
- [x] Understand repo structure and key auth/routes/models files

## Backend: Per-user session + validations
- [x] Create `backend-project/models/Session.js`
- [x] Add `backend-project/validators/validate.js` (beginner-level validators)


- [ ] Update `backend-project/middleware/auth.js` to verify JWT + active session

- [x] Update `backend-project/routes/auth.js`:
  - [x] Create session on login
  - [x] Logout invalidates session

- [ ] Update CRUD routes with validations and stricter isolation checks:
  - [ ] `routes/departments.js`
  - [ ] `routes/employees.js`
  - [ ] `routes/salaries.js`
  - [ ] `routes/reports.js` (month format)

## Testing
- [ ] Run `node backend-project/reset-db.js`
- [ ] Run `node backend-project/seed.js`
- [ ] Manually test auth isolation + logout revoke behavior

