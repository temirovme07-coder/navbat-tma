import React from 'react';
import { Check } from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Xizmat' },
  { id: 2, label: 'Sana va vaqt' },
  { id: 3, label: 'Tasdiqlash' },
];

export default function StepIndicator({ currentStep }) {
  return (
    <div className="mb-5 px-1">
      <div className="flex items-center justify-between">
        {STEPS.map((step, index) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;

          return (
            <React.Fragment key={step.id}>
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                    isCompleted || isActive
                      ? 'bg-tg-button text-tg-button-text'
                      : 'border border-tg-border bg-tg-secondary text-tg-hint'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : step.id}
                </div>
                <span
                  className={`text-xs font-medium ${
                    isActive || isCompleted ? 'text-tg-text' : 'text-tg-hint'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={`mx-2 h-[2px] flex-1 rounded-full transition-colors ${
                    currentStep > step.id ? 'bg-tg-button' : 'bg-tg-border'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
