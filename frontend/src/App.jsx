import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarCheck2, CheckCircle2, ListChecks } from 'lucide-react';
import StepIndicator from './components/StepIndicator';
import ServiceStep from './components/ServiceStep';
import DateTimeStep from './components/DateTimeStep';
import ConfirmStep, { isValidUzbekPhone } from './components/ConfirmStep';
import MyBookingsTab from './components/MyBookingsTab';
import {
  cancelBooking,
  createBooking,
  getBookings,
} from './services/bookingStorage';
import { formatUzbekDate, getUpcomingDates } from './utils/dateUtils';
import {
  WebApp,
  getTelegramUser,
  initTelegramApp,
  isTelegramWebApp,
  showTelegramAlert,
  showTelegramConfirm,
  triggerHaptic,
} from './utils/telegram';

export default function App() {
  const tgUser = useMemo(() => getTelegramUser(), []);
  const defaultDate = useMemo(() => getUpcomingDates(1)[0]?.iso ?? '', []);
  const inTelegram = useMemo(() => isTelegramWebApp(), []);

  const [activeTab, setActiveTab] = useState('book'); // 'book' | 'my'
  const [step, setStep] = useState(1); // 1 | 2 | 3
  const [selectedService, setSelectedService] = useState(null);
  const [selectedDate, setSelectedDate] = useState(defaultDate);
  const [selectedTime, setSelectedTime] = useState('');
  const [customerName, setCustomerName] = useState(tgUser.fullName || '');
  const [phone, setPhone] = useState('+998');
  const [createdBooking, setCreatedBooking] = useState(null);

  const [bookings, setBookings] = useState(() => getBookings());
  const [bookingsVersion, setBookingsVersion] = useState(0);

  useEffect(() => {
    const cleanup = initTelegramApp();
    return cleanup;
  }, []);

  const activeBookingsCount = useMemo(
    () => bookings.filter((b) => b.status === 'active').length,
    [bookings]
  );

  const canProceed = useMemo(() => {
    if (step === 1) return Boolean(selectedService);
    if (step === 2) return Boolean(selectedDate && selectedTime);
    if (step === 3) {
      return customerName.trim().length >= 2 && isValidUzbekPhone(phone);
    }
    return false;
  }, [step, selectedService, selectedDate, selectedTime, customerName, phone]);

  const resetBookingFlow = useCallback(() => {
    setStep(1);
    setSelectedService(null);
    setSelectedDate(defaultDate);
    setSelectedTime('');
    setCreatedBooking(null);
  }, [defaultDate]);

  const handleBack = useCallback(() => {
    triggerHaptic('selection');
    if (createdBooking) {
      resetBookingFlow();
      return;
    }
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  }, [createdBooking, resetBookingFlow, step]);

  const handleMainAction = useCallback(() => {
    if (!canProceed) return;

    if (step < 3) {
      triggerHaptic('impact');
      setStep((prev) => prev + 1);
      return;
    }

    try {
      const booking = createBooking({
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        priceLabel: selectedService.priceLabel,
        durationLabel: selectedService.durationLabel,
        date: selectedDate,
        time: selectedTime,
        customerName,
        phone,
        telegramUserId: tgUser.id,
      });

      setBookings(getBookings());
      setBookingsVersion((v) => v + 1);
      setCreatedBooking(booking);
      triggerHaptic('success');
    } catch (err) {
      triggerHaptic('error');
      showTelegramAlert(err.message || 'Xatolik yuz berdi, qayta urinib ko‘ring');
      setSelectedTime('');
      setStep(2);
    }
  }, [
    canProceed,
    step,
    selectedService,
    selectedDate,
    selectedTime,
    customerName,
    phone,
    tgUser.id,
  ]);

  // Sync Telegram WebApp MainButton & BackButton
  useEffect(() => {
    const showMain = activeTab === 'book' && !createdBooking;
    const showBack = activeTab === 'book' && step > 1 && !createdBooking;

    try {
      if (showBack) {
        WebApp.BackButton.show();
      } else {
        WebApp.BackButton.hide();
      }
      WebApp.BackButton.onClick(handleBack);
    } catch {
      // Ignore outside Telegram
    }

    try {
      if (showMain) {
        const buttonText = step === 3 ? 'Navbatga yozilish' : 'Davom etish';
        WebApp.MainButton.setText(buttonText);
        if (canProceed) {
          WebApp.MainButton.enable();
        } else {
          WebApp.MainButton.disable();
        }
        WebApp.MainButton.show();
      } else {
        WebApp.MainButton.hide();
      }
      WebApp.MainButton.onClick(handleMainAction);
    } catch {
      // Ignore outside Telegram
    }

    return () => {
      try {
        WebApp.BackButton.offClick(handleBack);
        WebApp.MainButton.offClick(handleMainAction);
      } catch {
        // Ignore outside Telegram
      }
    };
  }, [activeTab, step, createdBooking, canProceed, handleBack, handleMainAction]);

  const handleSelectService = (service) => {
    triggerHaptic('selection');
    setSelectedService(service);
  };

  const handleSelectDate = (dateIso) => {
    triggerHaptic('selection');
    setSelectedDate(dateIso);
    setSelectedTime('');
  };

  const handleSelectTime = (time) => {
    triggerHaptic('selection');
    setSelectedTime(time);
  };

  const handleCancelBooking = async (booking) => {
    const confirmed = await showTelegramConfirm(
      `${booking.serviceName} (${formatUzbekDate(booking.date)}, ${booking.time}) navbatini bekor qilasizmi?`
    );
    if (!confirmed) return;

    const updated = cancelBooking(booking.id);
    setBookings(updated);
    setBookingsVersion((v) => v + 1);
    triggerHaptic('warning');
  };

  return (
    <div className="min-h-screen bg-tg-bg text-tg-text">
      <div className="mx-auto flex min-h-screen max-w-md flex-col px-4 pb-24 pt-4">
        {/* Top Header */}
        <header className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {!inTelegram && activeTab === 'book' && step > 1 && !createdBooking && (
              <button
                type="button"
                onClick={handleBack}
                aria-label="Orqaga"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-tg-border bg-tg-secondary text-tg-text active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-tg-text">
                Navbatga yozilish
              </h1>
              <p className="text-xs text-tg-hint">
                Qulay vaqtni tanlang va onlayn band qiling
              </p>
            </div>
          </div>
        </header>

        {/* Top Navigation Tabs */}
        <nav
          className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl border border-tg-border bg-tg-secondary p-1"
          aria-label="Asosiy bo'limlar"
        >
          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setActiveTab('book');
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition-all ${
              activeTab === 'book'
                ? 'bg-tg-button text-tg-button-text shadow-sm'
                : 'text-tg-hint hover:text-tg-text'
            }`}
          >
            <CalendarCheck2 className="h-4 w-4" />
            Navbat olish
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setActiveTab('my');
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition-all ${
              activeTab === 'my'
                ? 'bg-tg-button text-tg-button-text shadow-sm'
                : 'text-tg-hint hover:text-tg-text'
            }`}
          >
            <ListChecks className="h-4 w-4" />
            <span>Mening navbatlarim</span>
            {activeBookingsCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                  activeTab === 'my'
                    ? 'bg-tg-button-text/20 text-tg-button-text'
                    : 'bg-tg-button text-tg-button-text'
                }`}
              >
                {activeBookingsCount}
              </span>
            )}
          </button>
        </nav>

        {/* Main Content */}
        <main className="flex-1">
          {activeTab === 'my' ? (
            <MyBookingsTab
              bookings={bookings}
              onCancelBooking={handleCancelBooking}
              onGoBook={() => {
                resetBookingFlow();
                setActiveTab('book');
              }}
            />
          ) : createdBooking ? (
            <div className="rounded-2xl border border-tg-border bg-tg-secondary p-6 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="text-lg font-bold text-tg-text">
                Navbatingiz tasdiqlandi!
              </h2>
              <p className="mt-1 text-sm text-tg-hint">
                Sizni belgilangan vaqtda kutib qolamiz.
              </p>

              <div className="mt-5 space-y-2 rounded-xl border border-tg-border bg-tg-bg p-4 text-left text-sm">
                <div className="flex justify-between">
                  <span className="text-tg-hint">Xizmat:</span>
                  <span className="font-semibold text-tg-text">
                    {createdBooking.serviceName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-tg-hint">Sana:</span>
                  <span className="font-semibold text-tg-text">
                    {formatUzbekDate(createdBooking.date)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-tg-hint">Vaqt:</span>
                  <span className="font-semibold text-tg-text">
                    {createdBooking.time}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-tg-hint">Narxi:</span>
                  <span className="font-semibold text-tg-link">
                    {createdBooking.priceLabel}
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    resetBookingFlow();
                    setActiveTab('my');
                  }}
                  className="rounded-xl border border-tg-border bg-tg-bg py-2.5 text-xs font-semibold text-tg-text active:scale-95"
                >
                  Mening navbatlarim
                </button>
                <button
                  type="button"
                  onClick={resetBookingFlow}
                  className="rounded-xl bg-tg-button py-2.5 text-xs font-semibold text-tg-button-text active:scale-95"
                >
                  Yana yozilish
                </button>
              </div>
            </div>
          ) : (
            <>
              <StepIndicator currentStep={step} />

              {step === 1 && (
                <ServiceStep
                  selectedServiceId={selectedService?.id}
                  onSelect={handleSelectService}
                />
              )}

              {step === 2 && (
                <DateTimeStep
                  selectedDate={selectedDate}
                  selectedTime={selectedTime}
                  onSelectDate={handleSelectDate}
                  onSelectTime={handleSelectTime}
                  bookingsVersion={bookingsVersion}
                />
              )}

              {step === 3 && (
                <ConfirmStep
                  service={selectedService}
                  date={selectedDate}
                  time={selectedTime}
                  customerName={customerName}
                  phone={phone}
                  onNameChange={setCustomerName}
                  onPhoneChange={setPhone}
                  telegramUsername={tgUser.username}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Browser preview fallback button when opened outside Telegram WebView */}
      {!inTelegram && activeTab === 'book' && !createdBooking && (
        <div className="fixed inset-x-0 bottom-0 border-t border-tg-border bg-tg-bg/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto max-w-md">
            <button
              type="button"
              disabled={!canProceed}
              onClick={handleMainAction}
              className={`w-full rounded-xl py-3.5 text-sm font-semibold transition-all ${
                canProceed
                  ? 'bg-tg-button text-tg-button-text shadow-sm active:scale-[0.99]'
                  : 'cursor-not-allowed bg-tg-secondary text-tg-hint'
              }`}
            >
              {step === 3 ? 'Navbatga yozilish' : 'Davom etish'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
