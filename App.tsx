import React, { useState, useCallback } from 'react';
import type { PromptData } from './types';
import { PROMPT_FIELDS, NEGATIVE_PROMPT_DEFAULT } from './constants';
import { InputField } from './components/InputField';
import { IconButton } from './components/IconButton';
import { OutputDisplay } from './components/OutputDisplay';
import { expandPromptIdea, generateFinalPrompts } from './services/geminiService';

const App: React.FC = () => {
  const initialPromptData: PromptData = PROMPT_FIELDS.reduce((acc, field) => {
    acc[field.name] = '';
    return acc;
  }, {} as PromptData);
  initialPromptData.negativePrompt = NEGATIVE_PROMPT_DEFAULT;

  const [promptData, setPromptData] = useState<PromptData>(initialPromptData);
  const [generatedPrompts, setGeneratedPrompts] = useState({ indonesia: '', inggris: '', json: '' });
  const [isLoadingExpand, setIsLoadingExpand] = useState(false);
  const [isLoadingGenerate, setIsLoadingGenerate] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setPromptData(prev => ({ ...prev, [name]: value }));
  }, []);
  
  const handleIndonesianPromptChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setGeneratedPrompts(prev => ({...prev, indonesia: e.target.value}));
  }, []);

  const handleExpandIdea = async () => {
    if (!promptData.idePrompt.trim()) {
      setError("Harap masukkan ide prompt terlebih dahulu.");
      return;
    }
    setIsLoadingExpand(true);
    setError(null);
    try {
      const expandedData = await expandPromptIdea(promptData.idePrompt);
      setPromptData(prev => ({
        ...prev,
        ...expandedData,
        negativePrompt: NEGATIVE_PROMPT_DEFAULT,
      }));
    } catch (err) {
      console.error("Error expanding idea:", err);
      setError("Gagal mengembangkan ide. Silakan coba lagi.");
    } finally {
      setIsLoadingExpand(false);
    }
  };

  const handleGeneratePrompt = async () => {
    setIsLoadingGenerate(true);
    setError(null);
    try {
      const finalPrompts = await generateFinalPrompts(promptData);
      setGeneratedPrompts(finalPrompts);
    } catch (err) {
      console.error("Error generating prompts:", err);
      setError("Gagal menghasilkan prompt akhir. Silakan coba lagi.");
    } finally {
      setIsLoadingGenerate(false);
    }
  };
  
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#E0F7FA] via-[#E3F2FD] to-[#E8EAF6] p-4 sm:p-6 lg:p-8 text-slate-800">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-indigo-800">
            VEO 3 PROMPT GENERATOR
          </h1>
          <p className="mt-2 text-lg text-slate-600">
            Kembangkan ide Anda menjadi prompt video yang detail dan sinematik.
          </p>
        </header>

        <main className="grid grid-cols-1 gap-8">
          {/* Bagian Input Form */}
          <div className="bg-white/50 backdrop-blur-xl border border-white/60 shadow-lg rounded-2xl p-6 space-y-4">
            <h2 className="text-2xl font-semibold text-indigo-800 border-b-2 border-sky-300 pb-2">Detail Prompt</h2>
            
            {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">{error}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {PROMPT_FIELDS.map((field) => (
                <div key={field.name} className={field.name === 'idePrompt' || field.name === 'detailTambahan' || field.name === 'negativePrompt' ? 'md:col-span-2 xl:col-span-3' : ''}>
                  <InputField
                    label={field.label}
                    name={field.name}
                    value={promptData[field.name as keyof PromptData]}
                    onChange={handleInputChange}
                    placeholder={field.placeholder}
                    isReadOnly={field.name === 'negativePrompt'}
                    Icon={field.name === 'idePrompt' ? (
                      <IconButton onClick={handleExpandIdea} isLoading={isLoadingExpand} ariaLabel="Kembangkan Ide">
                        <svg xmlns="http://www.w.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.256 9a1 1 0 010 1.789l-3.11 1.8-1.179 4.455a1 1 0 01-1.933 0L9.854 12.589l-3.11-1.8A1 1 0 016.744 9l3.11-1.8L11.033 2.744A1 1 0 0112 2z" clipRule="evenodd" /></svg>
                      </IconButton>
                    ) : undefined}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Bagian Tombol Generate */}
          <div className="bg-white/50 backdrop-blur-xl border border-white/60 shadow-lg rounded-2xl p-6 flex flex-col items-center justify-center">
            <button
              onClick={handleGeneratePrompt}
              disabled={isLoadingGenerate}
              className="w-full relative inline-flex items-center justify-center p-0.5 mb-2 overflow-hidden text-sm font-medium text-gray-900 rounded-lg group bg-gradient-to-br from-sky-500 to-indigo-600 group-hover:from-sky-500 group-hover:to-indigo-600 hover:text-white focus:ring-4 focus:outline-none focus:ring-blue-200 transition-all duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="w-full relative px-5 py-3.5 text-lg transition-all ease-in duration-75 bg-white rounded-md group-hover:bg-opacity-0 flex items-center justify-center">
                {isLoadingGenerate ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Menghasilkan...
                  </>
                ) : (
                  <>
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                   </svg>
                    Hasilkan Prompt Akhir
                  </>
                )}
              </span>
            </button>
          </div>
          
          {/* Bagian Output */}
          <OutputDisplay 
            indonesianPrompt={generatedPrompts.indonesia}
            onIndonesianChange={handleIndonesianPromptChange}
            englishPrompt={generatedPrompts.inggris}
            jsonPrompt={generatedPrompts.json}
            isLoading={isLoadingGenerate}
          />
        </main>
        
        <footer className="text-center mt-8 text-slate-500 text-sm">
          <p>@2025 VEO 3 PROMPT GENERATOR by LANBOY</p>
        </footer>
      </div>
    </div>
  );
};

export default App;