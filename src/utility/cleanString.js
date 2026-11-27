export const cleanString = (value) => (
  typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
);
