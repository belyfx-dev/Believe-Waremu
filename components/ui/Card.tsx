
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-brand-gray border border-gray-800/50 rounded-lg p-4 shadow-lg ${className}`}>
      {children}
    </div>
  );
};

export const CardHeader: React.FC<CardProps> = ({ children, className = '' }) => {
    return (
        <h2 className={`text-lg font-bold text-gray-200 border-b border-gray-700 pb-2 mb-4 ${className}`}>
            {children}
        </h2>
    )
}
