import React, { useMemo } from 'react';
import { Calendar, Clock, Lock } from 'lucide-react';
import { generateTimeSlots, getUpcomingDates } from '../utils/dateUtils';
import { getBookedSlotsForDate } from '../services/bookingStorage';

export default function DateTimeStep({
  selectedDate,
  selectedTime,
  onSelectDate,
  onSelectTime,
  bookingsVersion,
}) {
  const dates = useMemo(() => getUpcomingDates(7), []);
  const timeSlots = useMemo(() => generateTimeSlots(10, 19, 30), []);

  const bookedSlots = useMemo(() => {
    if (!selectedDate) return new Set();
    return getBookedSlotsForDate(selectedDate);
  }, [selectedDate, bookingsVersion]);

  return (
    <section className="space-y-5" aria-label="Sana va vaqtni tanlang">
      <div>
        <div className="mb-2.5 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-tg-link" />
          <h2 className="text-base font-bold text-tg-text">Sanani tanlang</h2>
        </div>

        <div className="no-scrollbar -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1">
          {dates.map((d) => {
            const isSelected = selectedDate === d.iso;
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => onSelectDate(d.iso)}
                className={`flex min-w-[74px] shrink-0 flex-col items-center rounded-2xl border px-3 py-2.5 transition-all active:scale-95 ${
                  isSelected
                    ? 'border-tg-button bg-tg-button text-tg-button-text shadow-sm'
                    : 'border-tg-border bg-tg-secondary text-tg-text'
                }`}
              >
                <span
                  className={`text-[11px] font-medium ${
                    isSelected ? 'text-tg-button-text/90' : 'text-tg-hint'
                  }`}
                >
                  {d.badge}
                </span>
                <span className="mt-0.5 text-lg font-bold leading-tight">
                  {d.dayNumber}
                </span>
                <span
                  className={`text-[11px] ${
                    isSelected ? 'text-tg-button-text/85' : 'text-tg-hint'
                  }`}
                >
                  {d.monthName.slice(0, 3)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-tg-link" />
            <h2 className="text-base font-bold text-tg-text">Vaqtni tanlang</h2>
          </div>
          <span className="text-xs text-tg-hint">10:00 – 19:00</span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {timeSlots.map((slot) => {
            const isBooked = bookedSlots.has(slot);
            const isSelected = selectedTime === slot && !isBooked;

            return (
              <button
                key={slot}
                type="button"
                disabled={isBooked}
                onClick={() => onSelectTime(slot)}
                className={`flex flex-col items-center justify-center rounded-xl border py-2.5 text-sm font-semibold transition-all ${
                  isBooked
                    ? 'cursor-not-allowed border-tg-border bg-tg-secondary/40 text-tg-hint/60 line-through'
                    : isSelected
                      ? 'border-tg-button bg-tg-button text-tg-button-text shadow-sm active:scale-95'
                      : 'border-tg-border bg-tg-secondary text-tg-text active:scale-95'
                }`}
              >
                <span>{slot}</span>
                {isBooked && (
                  <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-normal no-underline">
                    <Lock className="h-2.5 w-2.5" />
                    Band
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
