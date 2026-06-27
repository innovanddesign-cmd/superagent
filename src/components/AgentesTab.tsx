import React, { useState } from 'react';
import { callClaudeStream, dbOp } from '../lib/api';
import { Bot, Play, CheckCircle, Clock } from 'lucide-react';

const AGENTES = [
  { id: 'cmo', bg: 'bg-[#6366F1]', title: 'CMO Agent', desc: 'Marketing Estratégico', role: 'Experto en Marketing Estratégico (CMO), analítico, que diseña estrategias asimétricas, embudos de alta conversión y posicionamiento de mercado.' },
  { id: 'dev', bg: 'bg-[#10B981]', title: 'Dev Agent', desc: 'Arquitectura & Código', role: 'Full-Stack Developer Senior, meticuloso. Piensas en arquitectura, Vercel, Supabase y generas código limpio y documentado.' },
  { id: 'ops', bg: 'bg-[#F59E0B]', title: 'OPS Agent', desc: 'Operaciones & Procesos', role: 'COO especializado en automatizaciones, n8n, flujos de trabajo en Asana y optimización de recursos corporativos.' },
  { id: 'copy', bg: 'bg-[#EC4899]', title: 'Copy Agent', desc: 'Copywriting experto', role: 'Copywriter transaccional de DR (Direct Response). Tu objetivo es convertir. Usas lenguaje persuasivo, orientado al beneficio y sin clichés.' },
  { id: 'roi', bg: 'bg-[#14B8A6]', title: 'ROI Agent', desc: 'Análisis & Rentabilidad', role: 'CFO Fractional enfocado en Unit Economics y ROI de proyectos. Auditas presupuestos y evalúas el impacto económico.' },
  { id: 'custom', bg: 'bg-[#94A3B8]', title: 'Agente Custom', desc: 'Define tu propio rol', role: '' },
];

export const AgentesTab: React.FC = () => {
  const [selectedAgent, setSelectedAgent] = useState(AGENTES[0]);
  const [customRole, setCustomRole] = useState('');
  const [task, setTask] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleRun = async () => {
    if (!task) return;
    setIsGenerating(true);
    setError(null);
    setOutput('');

    const roleToUse = selectedAgent.id === 'custom' ? customRole : selectedAgent.role;
    const systemPrompt = `Eres el Agente de Innova & Design (${selectedAgent.title}).\nRol: ${roleToUse}\nSiempre respondes orientándote a la empresa y siguiendo el formato Diagnóstico → Acción → Entregable.`;

    try {
      let accumulated = '';
      await callClaudeStream({
        system: systemPrompt,
        messages: [{ role: 'user', content: task }]
      }, (delta) => {
        accumulated += delta;
        setOutput(accumulated);
      });

      // Guardar en Supabase (sin bloquear UI si falla)
      try {
        await dbOp('insert', 'agent_outputs', {
          data: {
            agent_name: selectedAgent.title,
            agent_role: selectedAgent.id,
            task,
            output: accumulated,
            status: 'pending'
          }
        });
      } catch (dbErr) {
        console.error('Error guardando en la DB:', dbErr);
      }

    } catch (err: any) {
      setError(err.message || 'Error executing agent');
      setOutput('');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-in fade-in duration-300">
      
      {/* Sidebar: Selección de Agente */}
      <div className="md:col-span-1 space-y-4">
        <h2 className="text-sm font-bold text-slate uppercase tracking-wider mb-4 border-b border-navy-3 pb-2">Directorios</h2>
        {AGENTES.map(agent => (
          <button
            key={agent.id}
            onClick={() => { setSelectedAgent(agent); setOutput(''); setError(null); }}
            className={`w-full text-left p-3 rounded-lg border transition-all flex items-center space-x-3 
              ${selectedAgent.id === agent.id ? 'bg-navy-3 border-indigo' : 'bg-navy-2 border-navy-3 hover:border-slate/50'}`}
          >
            <div className={`w-8 h-8 rounded shrink-0 flex items-center justify-center ${agent.bg}`}>
              <Bot size={16} className="text-white" />
            </div>
            <div>
              <div className="font-medium text-sm text-white">{agent.title}</div>
              <div className="text-xs text-slate-400">{agent.desc}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Main Area: Configuración y Tarea */}
      <div className="md:col-span-3 space-y-6">
        
        {/* Cabecera del Agente Activo */}
        <div className="bg-navy-2 border border-navy-3 rounded-xl p-5">
          <div className="flex items-center space-x-4 mb-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${selectedAgent.bg}`}>
              <Bot size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold flex items-center">
                {selectedAgent.title}
                {isGenerating && <span className="ml-3 inline-flex items-center text-xs font-mono text-indigo bg-indigo/10 px-2 py-1 rounded">
                  <span className="w-2 h-2 rounded-full bg-indigo animate-pulse mr-2"></span> EJECUTANDO
                </span>}
              </h2>
              <p className="text-sm text-slate-400">{selectedAgent.desc}</p>
            </div>
          </div>

          {selectedAgent.id === 'custom' && (
            <div className="mb-4">
              <label className="block text-xs font-mono text-slate mb-2">/ROLE_PROMPT</label>
              <textarea
                value={customRole}
                onChange={e => setCustomRole(e.target.value)}
                placeholder="Escribe el comportamiento esperado para este agente..."
                className="w-full h-24 bg-navy-3 border border-navy-4 rounded p-3 text-sm focus:border-indigo outline-none font-mono"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-slate mb-2">/TASK</label>
            <textarea
              value={task}
              onChange={e => setTask(e.target.value)}
              placeholder="¿Qué necesitas que haga?"
              className="w-full h-32 bg-navy-3 border border-navy-4 rounded p-3 text-sm focus:border-indigo outline-none"
            />
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleRun}
              disabled={isGenerating || !task}
              className="px-6 py-2 bg-indigo hover:bg-indigo-light text-white font-medium rounded-lg flex items-center transition-colors disabled:opacity-50"
            >
              <Play size={16} className="mr-2" />
              {isGenerating ? 'Generando...' : 'Ejecutar Agente'}
            </button>
          </div>
        </div>

        {/* Output Area */}
        {(output || error) && (
          <div className="bg-navy-3 border border-navy-4 rounded-xl p-0 overflow-hidden flex flex-col">
            <div className="bg-navy-2 px-4 py-2 border-b border-navy-4 flex justify-between items-center">
              <div className="text-xs font-mono text-slate flex items-center">
                <Clock size={12} className="mr-1" /> OUTPUT
              </div>
              {!isGenerating && !error && (
                <div className="text-xs text-amber font-mono flex items-center">
                  Pendiente de Auditoría
                </div>
              )}
            </div>
            <div className="p-5 text-sm leading-relaxed whitespace-pre-wrap font-sans text-slate-100 min-h-[200px]">
              {error ? (
                <span className="text-red font-mono">{error}</span>
              ) : (
                <>
                  {output}
                  {isGenerating && <span className="inline-block w-2 bg-slate-100 h-4 ml-1 animate-pulse align-middle"></span>}
                </>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
