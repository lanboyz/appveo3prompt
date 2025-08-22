import React from 'react';

interface OutputDisplayProps {
  indonesianPrompt: string;
  onIndonesianChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  englishPrompt: string;
  jsonPrompt: string;
  isLoading: boolean;
}

const OutputCard: React.FC<{ 
  title: string; 
  content: string; 
  isEditable?: boolean; 
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; 
  isLoading: boolean; 
  lang: string;
  fontClass?: string;
}> = ({ title, content, isEditable = false, onChange, isLoading, lang, fontClass = '' }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(content);
  };
  
  return (
    <div className="bg-white/50 backdrop-blur-xl border border-white/60 shadow-lg rounded-2xl p-6 relative">
      <h3 className="text-xl font-semibold text-indigo-800 mb-3">{title}</h3>
      <div className="relative">
        <textarea
          value={content}
          readOnly={!isEditable}
          onChange={isEditable ? onChange : undefined}
          rows={10}
          className={`w-full p-3 text-sm text-slate-700 bg-white/60 border border-transparent rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all duration-300 shadow-inner resize-none ${!isEditable ? 'cursor-default' : ''} ${fontClass}`}
          placeholder={isLoading ? "Sedang memproses..." : "Hasil prompt akan muncul di sini..."}
        />
        <button 
          onClick={handleCopy}
          className="absolute top-2 right-2 p-2 rounded-full text-sky-800 bg-white/70 hover:bg-sky-200/80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all duration-300"
          aria-label={`Salin prompt ${lang}`}
          title={`Salin prompt ${lang}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </button>
      </div>
    </div>
  );
};


export const OutputDisplay: React.FC<OutputDisplayProps> = ({ indonesianPrompt, onIndonesianChange, englishPrompt, jsonPrompt, isLoading }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <OutputCard 
        title="Hasil Prompt (Indonesia)"
        content={indonesianPrompt}
        isEditable={true}
        onChange={onIndonesianChange}
        isLoading={isLoading}
        lang="Indonesia"
      />
      <OutputCard 
        title="Hasil Prompt (Inggris - Final)"
        content={englishPrompt}
        isEditable={false}
        isLoading={isLoading}
        lang="Inggris - Final"
      />
      <div className="md:col-span-2">
         <OutputCard 
          title="Hasil Prompt (JSON - English)"
          content={jsonPrompt}
          isEditable={false}
          isLoading={isLoading}
          lang="JSON - English"
          fontClass="font-mono !text-xs"
        />
      </div>
    </div>
  );
};