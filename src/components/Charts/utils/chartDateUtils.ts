import {
  parseDateValue,
  toSeoulInputDate,
  toValidDate,
} from '@/shared/utils/dateUtils';

/** 서울 시간대 기준 'YYYY년 M월 D일' 형식으로 변환 */
export const formatLongDate = (dateString: string | Date) => {
  const date = toValidDate(dateString);
  if (!date) return '-';

  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Seoul',
  }).format(date);
};

/** 서울 시간대 기준 하루의 마지막 시각 반환 */
export const getSeoulDayEnd = (dateString: string) => {
  return new Date(
    parseDateValue(dateString).getTime() + 24 * 60 * 60 * 1000 - 1,
  );
};

/** 서울 날짜 기준으로 만 나이 계산 */
export const calculateAge = (birthDate: string): number => {
  if (!birthDate) return 0;

  const [year, month, day] = birthDate.split(/[-/.]/).map(Number);

  if (!year || !month || !day) return 0;

  const [currentYear, currentMonth, currentDay] = toSeoulInputDate()
    .split('-')
    .map(Number);

  let age = currentYear - year;

  const isBeforeBirthday =
    currentMonth < month || (currentMonth === month && currentDay < day);

  if (isBeforeBirthday) {
    age--;
  }

  return Math.max(0, age);
};
