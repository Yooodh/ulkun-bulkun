/** 날짜 전용 문자열을 서울 시간대의 자정으로 파싱하는 함수 */
export const parseDateValue = (dateString: string) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return new Date(`${dateString}T00:00:00+09:00`);
  }

  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(dateString);
  if (/^\d{4}-\d{2}-\d{2}T/.test(dateString) && !hasTimezone) {
    return new Date(`${dateString}+09:00`);
  }

  return new Date(dateString);
};

export const toValidDate = (dateString: string | Date) => {
  if (!dateString) return null;

  const date =
    dateString instanceof Date
      ? dateString
      : parseDateValue(dateString);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** 한국 시간 기준 YY. MM. DD 형식 포맷팅 함수 */
export const formatDate = (dateString: string | Date) => {
  const date = toValidDate(dateString);
  if (!date) return '-';

  const formatted = new Intl.DateTimeFormat('ko-KR', {
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Seoul',
  }).format(date);

  return formatted.replace(/\.$/, '');
};

/** Date 객체를 서울 시간대의 'YYYY-MM-DD' 형식으로 변환하는 함수 */
export const toSeoulInputDate = (date: Date = new Date()) => {
  if (Number.isNaN(date.getTime())) return '';

  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Seoul',
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
};

/** 날짜 객체나 문자열을 서울 시간대 기준의 HTML input용 'YYYY-MM-DD' 형식으로 변환하는 함수 */
export const toInputDate = (dateString: string | Date) => {
  const date = toValidDate(dateString);
  return date ? toSeoulInputDate(date) : '';
};
