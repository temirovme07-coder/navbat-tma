import React from 'react';
import { Calendar, Clock, Phone, Scissors, User } from 'lucide-react';
import { formatUzbekDate } from '../utils/dateUtils';

/**
 * Formats user input as an Uzbek phone number: +998 XX XXX XX XX
 */
export function formatUzbekPhone(rawValue) {
  let digits = rawValue.replace(/\D/g, '');
  if (digits.startsWith('998')) {
    digits = digits.slice(3);
  }
  digits = digits.slice(0, 9);

  const p1 = digits.slice(0, 2);
  const p2 = digits.slice(2, 5);
  const p3 = digits.slice(5, 7);
  const p4 = digits.slice(7, 9);

  let formatted = '+998';
  if (p1) formatted += ` ${p1}`;
  if (p2) formatted += ` ${p2}`;
  if (p3) formatted += ` ${p3}`;
  if (p4) formatted += ` ${p4}`;
  return formatted;
}

export function isValidUzbekPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('998');
}

export default function ConfirmStep({
  service,
  date,
  time,
  customerName,
  phone,
  onNameChange,
  onPhoneChange,
  telegramUsername,
}) {
  const phoneValid = isValidUzbekPhone(phone);
  const showPhoneHint = phone.replace(/\D/g, '').length > 3 && !phoneValid;

  return (
    <section className="space-y-4" aria-label="Ma'lumotlarni tasdiqlash">
      <div>
        <h2 className="text-lg font-bold text-tg-text">Tasdiqlash</h2>
        <p className="text-sm text-tg-hint">
          Buyurtma ma&apos;lumotlarini tekshirib, raqamingizni kiriting
        </p>
      </div>

      {/* Booking Summary Card */}
      <div className="rounded-2xl border border-tg-border bg-tg-secondary p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-tg-border pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-tg-button text-tg-button-text">
              <Scissors className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-tg-text">{service?.name}</p>
              <p className="text-xs text-tg-hint">{service?.durationLabel}</p>
            </div>
          </div>
          <span className="text-sm font-bold text-tg-link">{service?.priceLabel}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-tg-text">
            <Calendar className="h-4 w-4 shrink-0 text-tg-hint" />
            <span className="truncate font-medium">{formatUzbekDate(date)}</span>
          </div>
          <div className="flex items-center gap-2 text-tg-text">
            <Clock className="h-4 w-4 shrink-0 text-tg-hint" />
            <span className="font-medium">{time}</span>
          </div>
        </div>
      </div>

      {/* Customer Details Form */}
      <div className="space-y-3.5 rounded-2xl border border-tg-border bg-tg-secondary p-4">
        <div>
          <label
            htmlFor="customer-name"
            className="mb-1.5 flex items-center justify-between text-xs font-medium text-tg-hint"
          >
            <span>Ismingiz (Telegram)</span>
            {telegramUsername && (
              <span className="text-tg-link">@{telegramUsername}</span>
            )}
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tg-hint" />
            <input
              id="customer-name"
              type="text"
              value={customerName}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="Ismingizni kiriting"
              className="w-full rounded-xl border border-tg-border bg-tg-bg py-2.5 pl-10 pr-3 text-sm text-tg-text placeholder:text-tg-hint/70 focus:border-tg-button focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="customer-phone"
            className="mb-1.5 block text-xs font-medium text-tg-hint"
          >
            Telefon raqamingiz
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tg-hint" />
            <input
              id="customer-phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => onPhoneChange(formatUzbekPhone(e.target.value))}
              placeholder="+998 90 123 45 67"
              className="w-full rounded-xl border border-tg-border bg-tg-bg py-2.5 pl-10 pr-3 text-sm text-tg-text placeholder:text-tg-hint/70 focus:border-tg-button focus:outline-none"
            />
          </div>
          {showPhoneHint && (
            <p className="mt-1 text-xs text-red-500">
              To&apos;liq raqam kiriting: +998 XX XXX XX XX
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
