/** Calendar arithmetic on "YYYY-MM-DD" days. */
const utc = (day) => {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

export const addDays = (day, n) => new Date(utc(day) + n * 86400000).toISOString().slice(0, 10);
