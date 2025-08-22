
import React from 'react';

interface InputFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  isReadOnly?: boolean;
  Icon?: React.ReactNode;
}

export const InputField: React.FC<InputFieldProps> = ({ label, name, value, onChange, placeholder, isReadOnly = false, Icon }) => {
  return (
    <div className="relative w-full">
      <label htmlFor={name} className="block text-sm font-medium text-sky-900 mb-1">
        {label}
      </label>
      <div className="relative">
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={isReadOnly}
          rows={3}
          className={`w-full p-3 pr-12 text-sm text-slate-700 bg-white/60 border border-transparent rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all duration-300 shadow-inner appearance-none resize-none placeholder:text-slate-400 ${isReadOnly ? 'cursor-default bg-gray-100/70' : ''}`}
        />
        {Icon && (
          <div className="absolute top-1/2 right-2 -translate-y-1/2">
            {Icon}
          </div>
        )}
      </div>
    </div>
  );
};
