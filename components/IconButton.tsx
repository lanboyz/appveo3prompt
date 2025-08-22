
import React from 'react';

interface IconButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  children: React.ReactNode;
  ariaLabel: string;
}

export const IconButton: React.FC<IconButtonProps> = ({ onClick, isLoading = false, children, ariaLabel }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      aria-label={ariaLabel}
      className="p-2 rounded-full text-sky-800 bg-white/70 hover:bg-sky-200/80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-wait"
    >
      {isLoading ? (
        <svg className="animate-spin h-5 w-5 text-sky-800" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : (
        children
      )}
    </button>
  );
};
