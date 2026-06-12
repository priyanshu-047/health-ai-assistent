import React from 'react';

const Card = ({ children, className = '', hover = true }) => {
  return (
    <div 
      className={`
        relative overflow-hidden
        bg-black/40 backdrop-blur-xl 
        border border-white/10 
        rounded-2xl p-6 
        transition-all duration-500 ease-out
        ${hover ? 'hover:bg-black/60 hover:border-teal-500/50 hover:shadow-[0_0_30px_rgba(20,184,166,0.2)] hover:-translate-y-1' : ''} 
        ${className}
      `}
    >
      {/* Optional: Subtle Inner Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
      
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default Card;