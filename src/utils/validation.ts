export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const isValidPhone = (phone: string): boolean =>
  /^(\+213|0)(5|6|7)[0-9]{8}$/.test(phone.replace(/\s/g, ''));

export const isValidPassword = (password: string): boolean =>
  password.length >= 8;

export const isStrongPassword = (password: string): boolean =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);

export const isValidLicensePlate = (plate: string): boolean =>
  /^[0-9]{5}-[0-9]{3}-[0-9]{2}$/.test(plate.trim());
