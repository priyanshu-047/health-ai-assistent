import React from 'react';

const Button = ({ children, variant = 'primary', onClick, disabled, className = '', type = 'button' }) => {
  const baseClasses = 'px-6 py-3 font-bold rounded-xl transition-all duration-300 focus:outline-none active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed uppercase tracking-wider text-sm';
  
  const variants = {
    // Glowing Neon Teal
    primary: 'bg-teal-500 text-black hover:bg-teal-400 shadow-[0_0_20px_rgba(20,184,166,0.4)] hover:shadow-[0_0_30px_rgba(20,184,166,0.6)]',
    
    // Transparent Glass with White Border
    secondary: 'bg-white/5 backdrop-blur-md text-white border border-white/20 hover:bg-white/10 hover:border-white/40 shadow-xl',
    
    // Ghostly Teal Outline
    outline: 'bg-transparent text-teal-400 border-2 border-teal-500/50 hover:border-teal-400 hover:bg-teal-400/10 focus:ring-teal-500',
    
    // Minimalist Gray Ghost
    ghost: 'bg-transparent text-gray-400 hover:text-white hover:bg-white/5',
  };

  return (
    <button
      type={type}
      className={`${baseClasses} ${variants[variant]} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;