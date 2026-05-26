const isNonEmptyString = (value, fieldName = 'This field') => {
  if (typeof value !== 'string') return { ok: false, message: `${fieldName} must be a string.` };
  const v = value.trim();
  if (!v) return { ok: false, message: `${fieldName} is required.` };
  return { ok: true, value: v };
};

const validateUsername = (value) => {
  const res = isNonEmptyString(value, 'Username');
  if (!res.ok) return res;

  if (res.value.length < 3) {
    return { ok: false, message: 'Username must be at least 3 characters.' };
  }

  if (res.value.length > 30) {
    return { ok: false, message: 'Username must be at most 30 characters.' };
  }

  // Beginner-friendly rule: letters, numbers, underscore, dot
  if (!/^[A-Za-z0-9_.]+$/.test(res.value)) {
    return { ok: false, message: 'Username can only contain letters, numbers, underscore, and dot.' };
  }

  return res;
};

const validatePassword = (value) => {
  const res = isNonEmptyString(value, 'Password');
  if (!res.ok) return res;

  if (res.value.length < 6) {
    return { ok: false, message: 'Password must be at least 6 characters.' };
  }

  if (res.value.length > 50) {
    return { ok: false, message: 'Password must be at most 50 characters.' };
  }

  return { ok: true, value: res.value };
};

const validateRole = (value) => {
  if (value === undefined || value === null) return { ok: true, value: 'Human Resource' };

  if (typeof value !== 'string') {
    return { ok: false, message: 'Role must be a string.' };
  }

  const v = value.trim();
  if (!v) return { ok: false, message: 'Role is required.' };

  // Simple allowed list (beginner-level)
  const allowed = ['Human Resource', 'Admin', 'User'];
  if (!allowed.includes(v)) {
    return { ok: false, message: 'Invalid role.' };
  }

  return { ok: true, value: v };
};

// Rwanda phone validation (strict patterns)
// Accepts: +2507XXXXXXXX, +2508XXXXXXXX, +2501XXXXXXXX, +2502XXXXXXXX
// OR: 07XXXXXXXX, 08XXXXXXXX, 01XXXXXXXX, 02XXXXXXXX
const validateRwandaPhone = (value) => {
  if (typeof value !== 'string') {
    return { ok: false, message: 'Phone must be a string.' };
  }

  const v = value.trim();
  if (!v) return { ok: false, message: 'Phone number is required.' };

  const patterns = [
    /^\+2507\d{8}$/,
    /^\+2508\d{8}$/,
    /^\+2501\d{8}$/,
    /^\+2502\d{8}$/,
    /^07\d{8}$/,
    /^08\d{8}$/,
    /^01\d{8}$/,
    /^02\d{8}$/,
  ];

  const ok = patterns.some((p) => p.test(v));
  if (!ok) {
    return {
      ok: false,
      message:
        'Phone number must be a valid Rwanda number (example: 07XXXXXXXX, 08XXXXXXXX, +2507XXXXXXXX).',
    };
  }

  return { ok: true, value: v };
};

const validateChannel = (value) => {
  if (typeof value !== 'string') return { ok: false, message: 'Channel must be a string.' };
  const v = value.trim().toLowerCase();
  if (!['whatsapp', 'gmail'].includes(v)) {
    return { ok: false, message: 'Invalid channel. Use "whatsapp" or "gmail".' };
  }
  return { ok: true, value: v };
};

const validateEmail = (value) => {
  const res = isNonEmptyString(value, 'Email');
  if (!res.ok) return res;

  // Simple email rule
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(res.value)) {
    return { ok: false, message: 'Invalid email address.' };
  }
  return res;
};

const validate6DigitCode = (value) => {
  if (typeof value !== 'string' && typeof value !== 'number') {
    return { ok: false, message: 'Code must be a string or number.' };
  }

  const s = String(value).trim();
  if (!/^\d{6}$/.test(s)) {
    return { ok: false, message: 'Code must be exactly 6 digits.' };
  }
  return { ok: true, value: s };
};

const validateGender = (value) => {
  if (typeof value !== 'string') return { ok: false, message: 'Gender must be a string.' };
  const v = value.trim();
  if (!['Male', 'Female'].includes(v)) {
    return { ok: false, message: 'Gender must be either "Male" or "Female".' };
  }
  return { ok: true, value: v };
};

const validateName = (value, fieldName) => {
  const res = isNonEmptyString(value, fieldName);
  if (!res.ok) return res;

  // Beginner-friendly: letters, spaces, hyphen, apostrophe
  if (!/^[A-Za-z\s'-]+$/.test(res.value)) {
    return { ok: false, message: `${fieldName} has invalid characters.` };
  }

  if (res.value.length < 2) return { ok: false, message: `${fieldName} is too short.` };
  if (res.value.length > 40) return { ok: false, message: `${fieldName} is too long.` };

  return res;
};

const validateAddress = (value) => {
  const res = isNonEmptyString(value, 'Address');
  if (!res.ok) return res;
  if (res.value.length < 5) return { ok: false, message: 'Address is too short.' };
  if (res.value.length > 120) return { ok: false, message: 'Address is too long.' };
  return res;
};

const validateNonNegativeNumber = (value, fieldName) => {
  const num = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(num)) return { ok: false, message: `${fieldName} must be a number.` };
  if (num < 0) return { ok: false, message: `${fieldName} must be >= 0.` };
  return { ok: true, value: num };
};

const validateDateNotFuture = (value, fieldName) => {
  if (!value) return { ok: false, message: `${fieldName} is required.` };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return { ok: false, message: `${fieldName} must be a valid date.` };
  }

  const now = new Date();
  // compare date-only feel: allow until now
  if (d.getTime() > now.getTime()) {
    return { ok: false, message: `${fieldName} cannot be in the future.` };
  }

  return { ok: true, value: d };
};

const validateObjectId = (value, fieldName) => {
  if (!value) return { ok: false, message: `${fieldName} is required.` };
  const s = String(value);
  // Mongo ObjectId = 24 hex chars
  if (!/^[a-fA-F0-9]{24}$/.test(s)) {
    return { ok: false, message: `${fieldName} is not a valid id.` };
  }
  return { ok: true, value: s };
};

const validateDepartmentCode = (value) => {
  const res = isNonEmptyString(value, 'Department code');
  if (!res.ok) return res;

  const v = res.value.toUpperCase();
  if (!/^[A-Z]{2,8}$/.test(v)) {
    return { ok: false, message: 'Department code must be 2-8 uppercase letters only.' };
  }

  return { ok: true, value: v };
};

const validateYearMonth = (value) => {
  if (typeof value !== 'string') return { ok: false, message: 'Month must be a string.' };
  const v = value.trim();
  if (!/^\d{4}-\d{2}$/.test(v)) {
    return { ok: false, message: 'Month must be in format YYYY-MM.' };
  }
  const [yearS, monthS] = v.split('-');
  const year = Number(yearS);
  const month = Number(monthS);
  if (year < 2000 || year > 2100) return { ok: false, message: 'Year is out of range.' };
  if (month < 1 || month > 12) return { ok: false, message: 'Month must be between 01 and 12.' };
  return { ok: true, value: v };
};

module.exports = {
  isNonEmptyString,
  validateUsername,
  validatePassword,
  validateRole,
  validateRwandaPhone,
  validateChannel,
  validateEmail,
  validate6DigitCode,
  validateGender,
  validateName,
  validateAddress,
  validateNonNegativeNumber,
  validateDateNotFuture,
  validateObjectId,
  validateDepartmentCode,
  validateYearMonth,
};

