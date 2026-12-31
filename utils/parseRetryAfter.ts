export const parseRetryAfter = (header: string | null): number => {
  if (!header) return 60;

  const numeric = Number(header);
  if (Number.isFinite(numeric) && numeric > 0) {
    return Math.ceil(numeric);
  }

  const parsedDate = Date.parse(header);
  if (Number.isFinite(parsedDate)) {
    const diffSec = Math.ceil((parsedDate - Date.now()) / 1000);
    return diffSec > 0 ? diffSec : 60;
  }

  return 60;
};
