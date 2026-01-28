
import React, { useState, useRef } from 'react';
import { UserPersona, GeminiAnalysisResult, AppStatus } from './types';
import { analyzePersona } from './services/geminiService';

const App: React.FC = () => {
  const [persona, setPersona] = useState<UserPersona>({
    name: '',
    age: '',
    occupation: '',
    gender: '',
    tastes: '',
    fears: '',
    frustrations: '',
    desires: ''
  });

  const [editableResult, setEditableResult] = useState<GeminiAnalysisResult>({
    insight: '',
    hmw_user: '',
    hmw_goal: '',
    hmw_context: ''
  });

  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [errorMessage, setErrorMessage] = useState('');
  
  const reportRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setPersona(prev => ({ ...prev, [name]: value }));
  };

  const handleResultChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditableResult(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async () => {
    if (!persona.name || !persona.age || !persona.occupation) {
      alert("Por favor completa al menos el nombre, la edad y la ocupación.");
      return;
    }

    setStatus(AppStatus.LOADING);
    setErrorMessage('');
    
    try {
      const data = await analyzePersona(persona);
      setEditableResult(data);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      setErrorMessage(err.message || 'Ocurrió un error inesperado al conectar con Gemini.');
      setStatus(AppStatus.ERROR);
    }
  };

  const exportPDF = async () => {
    if (!reportRef.current) return;

    // @ts-ignore
    const { jsPDF } = window.jspdf;
    // @ts-ignore
    const html2canvas = window.html2canvas;

    try {
      const captureElement = reportRef.current;
      
      // Select all textareas to expand them
      const textareas = captureElement.querySelectorAll('textarea') as NodeListOf<HTMLTextAreaElement>;
      
      // Save original heights and overflow
      const originalStyles = Array.from(textareas).map(ta => ({
        height: ta.style.height,
        overflow: ta.style.overflow,
        minHeight: ta.style.minHeight
      }));

      // Force expansion for the screenshot
      textareas.forEach(ta => {
        ta.style.height = 'auto';
        ta.style.height = (ta.scrollHeight + 5) + 'px'; // +5 for safety padding
        ta.style.overflow = 'hidden';
        ta.style.minHeight = '0';
      });

      const canvas = await html2canvas(captureElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (clonedDoc: Document) => {
          const clonedElement = clonedDoc.getElementById('printable-area');
          if (clonedElement) {
             clonedElement.style.height = 'auto';
             clonedElement.style.padding = '40px';
             // Ensure all textareas in the clone are also expanded correctly
             const clonedTAs = clonedElement.querySelectorAll('textarea') as NodeListOf<HTMLTextAreaElement>;
             clonedTAs.forEach(ta => {
                ta.style.height = 'auto';
                ta.style.height = (ta.scrollHeight + 5) + 'px';
                ta.style.overflow = 'hidden';
                ta.style.border = 'none'; // Optional: remove borders for a cleaner look in PDF
                ta.style.background = 'rgba(79, 70, 229, 0.05)'; // Keep the light indigo background
             });
          }
        }
      });

      // Restore original styles to the real UI
      textareas.forEach((ta, i) => {
        ta.style.height = originalStyles[i].height;
        ta.style.overflow = originalStyles[i].overflow;
        ta.style.minHeight = originalStyles[i].minHeight;
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Workshop_Design_Thinking_${persona.name.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error("Error generating PDF:", err);
      alert("Error al generar el PDF. Por favor intenta de nuevo.");
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-slate-50 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200">
              DT
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800 leading-none">Persona Insight AI</h1>
              <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest mt-1">Metodologías Ágiles</p>
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-end">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Estado del Sistema</span>
             <div className="flex items-center gap-2 mt-1">
                <span className={`w-2 h-2 rounded-full ${status === AppStatus.LOADING ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}></span>
                <span className="text-xs font-medium text-slate-500">API Gemini Conectada</span>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Form Section */}
          <section className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
                <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                Perfil del User Persona
              </h2>
              
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Nombre Completo</label>
                    <input 
                      name="name" value={persona.name} onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-medium"
                      placeholder="Ej: Ana García"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Edad</label>
                    <input 
                      name="age" value={persona.age} onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-medium"
                      placeholder="Ej: 24 años"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Ocupación</label>
                    <input 
                      name="occupation" value={persona.occupation} onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-medium"
                      placeholder="Ej: Estudiante de Arte"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Identidad / Género</label>
                    <input 
                      name="gender" value={persona.gender} onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-medium"
                      placeholder="Ej: Femenino"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Intereses y Estilo de Vida</label>
                  <textarea 
                    name="tastes" value={persona.tastes} onChange={handleInputChange}
                    rows={2}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-sm leading-relaxed"
                    placeholder="¿Qué le apasiona o cómo ocupa su tiempo?"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-red-400 uppercase tracking-widest mb-1.5">Barreras / Miedos</label>
                    <textarea 
                      name="fears" value={persona.fears} onChange={handleInputChange}
                      rows={2}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-sm leading-relaxed"
                      placeholder="¿Qué le impide avanzar?"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1.5">Frustraciones</label>
                    <textarea 
                      name="frustrations" value={persona.frustrations} onChange={handleInputChange}
                      rows={2}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-sm leading-relaxed"
                      placeholder="¿Qué le molesta actualmente?"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1.5">Aspiraciones y Sueños</label>
                  <textarea 
                    name="desires" value={persona.desires} onChange={handleInputChange}
                    rows={2}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-sm leading-relaxed"
                    placeholder="¿Cuál es su meta ideal?"
                  />
                </div>
              </div>

              <button 
                onClick={handleGenerate}
                disabled={status === AppStatus.LOADING}
                className={`w-full mt-8 py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
                  status === AppStatus.LOADING ? 'bg-indigo-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95 shadow-indigo-100'
                }`}
              >
                {status === AppStatus.LOADING ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Procesando con IA...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                    Generar con Gemini AI
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Result Section */}
          <section className="lg:col-span-7 space-y-6">
            {(status === AppStatus.IDLE || status === AppStatus.ERROR) && (
              <div className="h-full min-h-[500px] border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center p-12 text-center text-slate-400 bg-white/50">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-10 h-10 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
                </div>
                <h3 className="text-xl font-bold text-slate-400">Panel de Resultados</h3>
                <p className="text-sm max-w-xs mt-2 leading-relaxed">Completa el formulario y genera el análisis para visualizar el Insight y la propuesta HMW.</p>
              </div>
            )}

            {status === AppStatus.LOADING && (
              <div className="h-full min-h-[500px] bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center p-12 text-center shadow-sm">
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-indigo-50 border-t-indigo-600 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center font-black text-indigo-600 tracking-tighter">GEMINI</div>
                </div>
                <h3 className="mt-8 text-2xl font-bold text-slate-800 tracking-tight">Destilando el problema...</h3>
                <p className="mt-3 text-slate-500 max-w-sm leading-relaxed">Buscando una verdad empática basada en los miedos y deseos de <strong>{persona.name || 'tu usuario'}</strong>.</p>
              </div>
            )}

            {status === AppStatus.SUCCESS && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                <div id="printable-area" ref={reportRef} className="bg-white rounded-2xl p-10 shadow-xl border border-slate-200 space-y-10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-50 rounded-bl-full -mr-20 -mt-20 opacity-40 pointer-events-none"></div>
                  
                  <div className="border-b border-slate-100 pb-8 flex justify-between items-end">
                    <div>
                      <h2 className="text-3xl font-black text-slate-900 tracking-tight">Reporte de Empatía</h2>
                      <p className="text-slate-500 mt-1 uppercase text-[10px] font-bold tracking-widest">Design Thinking Workshop</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-1">User Persona</p>
                      <p className="text-lg font-bold text-slate-800">{persona.name || 'Anónimo'}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                      <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-white text-[10px] font-bold">01</div>
                      Insight Profundo
                    </h3>
                    <div className="relative group">
                      <textarea
                        name="insight"
                        value={editableResult.insight}
                        onChange={handleResultChange}
                        className="w-full p-6 bg-indigo-50/50 rounded-2xl border-2 border-transparent focus:border-indigo-200 focus:bg-white transition-all italic text-slate-800 text-lg leading-relaxed shadow-inner outline-none min-h-[100px]"
                        title="Haz clic para editar el insight"
                      />
                    </div>
                    <p className="text-[9px] text-slate-400 font-bold italic uppercase tracking-tighter">La IA ha detectado una verdad profunda. Puedes editarla libremente.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                      <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-white text-[10px] font-bold">02</div>
                      How Might We? (Pregunta Dinámica)
                    </h3>
                    
                    <div className="grid grid-cols-1 gap-5 p-8 bg-slate-50 rounded-3xl border border-slate-100 shadow-inner">
                      <div className="flex flex-col md:flex-row items-baseline gap-4">
                        <span className="text-slate-400 font-bold text-xl min-w-[150px]">¿Cómo podríamos</span>
                        <div className="flex-1 w-full">
                          <label className="block text-[8px] font-black text-indigo-500 uppercase tracking-widest mb-1.5 ml-1">Usuario</label>
                          <textarea
                            name="hmw_user"
                            value={editableResult.hmw_user}
                            onChange={handleResultChange}
                            rows={1}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row items-baseline gap-4">
                        <span className="text-slate-400 font-bold text-xl min-w-[150px]">ayudar a lograr que</span>
                        <div className="flex-1 w-full">
                          <label className="block text-[8px] font-black text-indigo-500 uppercase tracking-widest mb-1.5 ml-1">Objetivo / Necesidad</label>
                          <textarea
                            name="hmw_goal"
                            value={editableResult.hmw_goal}
                            onChange={handleResultChange}
                            rows={1}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row items-baseline gap-4">
                        <span className="text-slate-400 font-bold text-xl min-w-[150px]">en el contexto de</span>
                        <div className="flex-1 w-full relative">
                          <label className="block text-[8px] font-black text-indigo-500 uppercase tracking-widest mb-1.5 ml-1">Situación / Contexto</label>
                          <textarea
                            name="hmw_context"
                            value={editableResult.hmw_context}
                            onChange={handleResultChange}
                            rows={1}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none pr-10 transition-all resize-none"
                          />
                          <span className="absolute bottom-3 right-4 text-slate-400 font-bold text-xl">?</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-10 border-t border-slate-100 grid grid-cols-2 gap-x-12 gap-y-8">
                     <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-100 pb-2">Perfil Base</h4>
                        <div className="text-xs text-slate-600 space-y-1">
                          <p><strong>Edad:</strong> {persona.age}</p>
                          <p><strong>Ocupación:</strong> {persona.occupation}</p>
                          <p><strong>Género:</strong> {persona.gender}</p>
                        </div>
                        
                        <h4 className="text-[10px] font-black text-red-400 uppercase tracking-[0.2em] border-b border-red-50 pb-2 pt-4">Dolores y Miedos</h4>
                        <p className="text-xs text-slate-600 leading-relaxed italic">{persona.frustrations || 'N/A'}</p>
                        <p className="text-xs text-slate-600 leading-relaxed italic">{persona.fears || 'N/A'}</p>
                     </div>
                     <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] border-b border-emerald-50 pb-2">Deseos y Metas</h4>
                        <p className="text-xs text-slate-600 leading-relaxed italic">{persona.desires || 'N/A'}</p>
                        
                        <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] border-b border-indigo-50 pb-2 pt-4">Gustos / Intereses</h4>
                        <p className="text-xs text-slate-600 leading-relaxed italic">{persona.tastes || 'N/A'}</p>
                     </div>
                  </div>

                  <div className="pt-12 text-center text-[8px] font-black text-slate-300 uppercase tracking-[0.4em]">
                    Inteligencia Artificial aplicada al Diseño Centrado en las Personas
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                   <button 
                    onClick={handleGenerate}
                    className="flex-1 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold transition-all hover:bg-slate-50 flex items-center justify-center gap-2"
                   >
                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                     Refinar con IA
                   </button>
                   <button 
                    onClick={exportPDF}
                    className="flex-[2] py-4 bg-slate-900 hover:bg-black text-white rounded-2xl font-bold transition-all shadow-xl flex items-center justify-center gap-2 group active:scale-95"
                  >
                    <svg className="w-5 h-5 group-hover:-translate-y-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                    Descargar Análisis Completo (PDF)
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-200 pt-10 pb-12 text-center">
        <div className="w-12 h-1 bg-indigo-100 mx-auto mb-8 rounded-full"></div>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.5em]">Herramienta Académica para Estudiantes</p>
      </footer>
    </div>
  );
};

export default App;
