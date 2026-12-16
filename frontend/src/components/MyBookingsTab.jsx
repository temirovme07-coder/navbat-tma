import React from 'react';
import { Calendar, Clock, Phone, Scissors, Trash2, CalendarX } from 'lucide-react';
import { formatUzbekDate } from '../utils/dateUtils';

export default function MyBookingsTab({ bookings, onCancelBooking, onGoBook }) {
  if (!bookings.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-tg-border bg-tg-secondary px-6 py-12 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-tg-bg text-tg-hint border border-tg-border">
          <CalendarX className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-tg-text">
          Hozircha navbatlar yo&apos;q
        </h3>
        <p className="mt-1 text-sm text-tg-hint">
          Siz hali birorta xizmatga navbatga yozilmagansiz.
        </p>
        <button
          type="button"
          onClick={onGoBook}
          className="mt-5 rounded-xl bg-tg-button px-5 py-2.5 text-sm font-semibold text-tg-button-text active:scale-95"
        >
          Navbatga yozilish
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {bookings.map((booking) => {
        const isActive = booking.status === 'active';

        return (
          <div
            key={booking.id}
            className={`rounded-2xl border p-4 transition-opacity ${
              isActive
                ? 'border-tg-border bg-tg-secondary'
                : 'border-tg-border bg-tg-secondary/45 opacity-70'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    isActive
                      ? 'bg-tg-button text-tg-button-text'
                      : 'bg-tg-bg text-tg-hint border border-tg-border'
                  }`}
                >
                  <Scissors className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-tg-text">
                    {booking.serviceName}
                  </h3>
                  <p className="text-xs text-tg-hint">
                    {booking.priceLabel} • {booking.durationLabel}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-red-500/15 text-red-600 dark:text-red-400'
                }`}
              >
                {isActive ? 'Faol' : 'Bekor qilingan'}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-tg-bg p-2.5 text-xs text-tg-text border border-tg-border">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-tg-hint" />
                <span className="truncate font-medium">
                  {formatUzbekDate(booking.date)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-tg-hint" />
                <span className="font-medium">{booking.time}</span>
              </div>
              <div className="col-span-2 flex items-center gap-1.5 text-tg-hint">
                <Phone className="h-3.5 w-3.5" />
                <span>
                  {booking.customerName} • {booking.phone}
                </span>
              </div>
            </div>

            {isActive && (
              <button
                type="button"
                onClick={() => onCancelBooking(booking)}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500/15 active:scale-[0.99] dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Navbatni bekor qilish
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
