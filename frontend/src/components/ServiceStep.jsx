import React from 'react';
import { Check, Clock, Scissors, Sparkles, User } from 'lucide-react';
import { SERVICES } from '../data/services';

const ICON_MAP = {
  scissors: Scissors,
  user: User,
  sparkles: Sparkles,
};

export default function ServiceStep({ selectedServiceId, onSelect }) {
  return (
    <section aria-label="Xizmat turini tanlang">
      <div className="mb-3">
        <h2 className="text-lg font-bold text-tg-text">Xizmatni tanlang</h2>
        <p className="text-sm text-tg-hint">
          O&apos;zingizga mos xizmat turini belgilang
        </p>
      </div>

      <div className="space-y-3">
        {SERVICES.map((service) => {
          const Icon = ICON_MAP[service.icon] || Scissors;
          const isSelected = selectedServiceId === service.id;

          return (
            <button
              key={service.id}
              type="button"
              onClick={() => onSelect(service)}
              className={`w-full rounded-2xl border p-4 text-left transition-all active:scale-[0.99] ${
                isSelected
                  ? 'border-tg-button bg-tg-secondary ring-2 ring-tg-button/30'
                  : 'border-tg-border bg-tg-secondary/60 hover:bg-tg-secondary'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isSelected
                        ? 'bg-tg-button text-tg-button-text'
                        : 'bg-tg-bg text-tg-text border border-tg-border'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold text-tg-text">
                        {service.name}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-tg-border bg-tg-bg px-2 py-0.5 text-xs font-medium text-tg-hint">
                        <Clock className="h-3 w-3" />
                        {service.durationLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-tg-hint">
                      {service.description}
                    </p>
                    <p className="mt-2 text-sm font-bold text-tg-link">
                      {service.priceLabel}
                    </p>
                  </div>
                </div>

                <div
                  className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isSelected
                      ? 'border-tg-button bg-tg-button text-tg-button-text'
                      : 'border-tg-border bg-tg-bg'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
