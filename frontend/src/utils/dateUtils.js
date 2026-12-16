const UZ_WEEKDAYS_SHORT = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
const UZ_WEEKDAYS_FULL = [
  'Yakshanba',
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
];
const UZ_MONTHS = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
];

function toLocalIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Generates today + next 6 days (7 days total) for the date picker.
 */
export function getUpcomingDates(daysCount = 7) {
  const result = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < daysCount; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);

    const dayIndex = d.getDay();
    let badge = UZ_WEEKDAYS_SHORT[dayIndex];
    if (i === 0) badge = 'Bugun';
    if (i === 1) badge = 'Ertaga';

    result.push({
      iso: toLocalIsoDate(d),
      dayNumber: d.getDate(),
      monthName: UZ_MONTHS[d.getMonth()],
      weekdayShort: UZ_WEEKDAYS_SHORT[dayIndex],
      weekdayFull: UZ_WEEKDAYS_FULL[dayIndex],
      badge,
      isToday: i === 0,
    });
  }

  return result;
}

/**
 * Formats a YYYY-MM-DD date string into readable Uzbek, e.g. "16 Dekabr, Chorshanba".
 */
export function formatUzbekDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return `${d.getDate()} ${UZ_MONTHS[d.getMonth()]}, ${UZ_WEEKDAYS_FULL[d.getDay()]}`;
}

/**
 * Generates 30-minute time slots from 10:00 to 19:00 inclusive.
 */
export function generateTimeSlots(startHour = 10, endHour = 19, stepMinutes = 30) {
  const slots = [];
  const startTotal = startHour * 60;
  const endTotal = endHour * 60;

  for (let mins = startTotal; mins <= endTotal; mins += stepMinutes) {
    const h = String(Math.floor(mins / 60)).padStart(2, '0');
    const m = String(mins % 60).padStart(2, '0');
    slots.push(`${h}:${m}`);
  }

  return slots;
}
