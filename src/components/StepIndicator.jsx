import React from 'react';

const StepIndicator = ({ steps, currentStep }) => {
  return (
    <div className="flex justify-between items-center w-full max-w-3xl mx-auto mb-12">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;

        return (
          <div key={step.id} className="flex flex-col items-center relative flex-1">
            {/* Connector lines with Energy Glow */}
            {index > 0 && (
              <div
                className={`absolute top-4 left-0 w-1/2 h-[2px] transition-all duration-500 ${
                  isCompleted 
                    ? 'bg-teal-400 shadow-[0_0_8px_#2dd4bf]' 
                    : 'bg-white/10'
                }`}
                style={{ transform: 'translateX(-100%)' }}
              />
            )}
            {index < steps.length - 1 && (
              <div
                className={`absolute top-4 right-0 w-1/2 h-[2px] transition-all duration-500 ${
                  index < currentStep 
                    ? 'bg-teal-400 shadow-[0_0_8px_#2dd4bf]' 
                    : 'bg-white/10'
                }`}
                style={{ transform: 'translateX(100%)' }}
              />
            )}

            {/* Step circle */}
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center z-10 transition-all duration-500 ${
                isCompleted
                  ? 'bg-teal-500 text-black shadow-[0_0_15px_rgba(20,184,166,0.6)]'
                  : isActive
                  ? 'bg-teal-500/20 border-2 border-teal-400 text-teal-400 shadow-[0_0_20px_rgba(45,212,191,0.3)] scale-110'
                  : 'bg-white/5 border border-white/10 text-gray-500'
              }`}
            >
              {isCompleted ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <span className="font-bold font-mono">{index + 1}</span>
              )}
            </div>

            {/* Step label */}
            <span
              className={`mt-3 text-xs uppercase tracking-widest font-bold transition-colors duration-500 ${
                isCompleted || isActive ? 'text-teal-400' : 'text-gray-600'
              }`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default StepIndicator;