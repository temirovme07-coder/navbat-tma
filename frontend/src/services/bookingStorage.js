/**
 * Booking persistence layer backed by localStorage.
 *
 * Structured with an explicit CRUD interface so it can later be replaced
 * with Supabase queries (e.g. `supabase.from('bookings')`) without changing UI components.
 */

const STORAGE_KEY = 'navbat_tma_bookings_v1';

function readAll() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(bookings) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `bk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Returns all bookings sorted with active upcoming bookings first.
 */
export function getBookings() {
  const bookings = readAll();
  return bookings.sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === 'active' ? -1 : 1;
    }
    const dtA = `${a.date}T${a.time}`;
    const dtB = `${b.date}T${b.time}`;
    return dtA.localeCompare(dtB);
  });
}

/**
 * Returns a Set of time strings (e.g. "14:00") already booked for a given YYYY-MM-DD date.
 */
export function getBookedSlotsForDate(dateStr) {
  const bookings = readAll();
  const occupied = new Set();
  for (const booking of bookings) {
    if (booking.date === dateStr && booking.status === 'active') {
      occupied.add(booking.time);
    }
  }
  return occupied;
}

/**
 * Creates and persists a new active booking.
 * Throws if the requested slot is already booked.
 */
export function createBooking({
  serviceId,
  serviceName,
  priceLabel,
  durationLabel,
  date,
  time,
  customerName,
  phone,
  telegramUserId = null,
}) {
  const bookings = readAll();
  const alreadyBooked = bookings.some(
    (b) => b.date === date && b.time === time && b.status === 'active'
  );

  if (alreadyBooked) {
    throw new Error('Bu vaqt allaqachon band qilingan');
  }

  const newBooking = {
    id: generateId(),
    serviceId,
    serviceName,
    priceLabel,
    durationLabel,
    date,
    time,
    customerName: customerName.trim(),
    phone: phone.trim(),
    telegramUserId,
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  writeAll([newBooking, ...bookings]);
  return newBooking;
}

/**
 * Marks a booking as cancelled (freeing up its slot) and returns the updated list.
 */
export function cancelBooking(bookingId) {
  const bookings = readAll();
  const updated = bookings.map((b) =>
    b.id === bookingId
      ? { ...b, status: 'cancelled', cancelledAt: new Date().toISOString() }
      : b
  );
  writeAll(updated);
  return getBookings();
}
