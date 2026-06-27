import React, { useState, useEffect } from 'react';
import { dbOp } from '../lib/api';
import { Activity, CheckCircle, Clock, Server, Folder } from 'lucide-react';

export const DashboardTab: React.FC<{ onNavigateToAuditor: () => void }> = ({ onNavigateToAuditor }) => {
  const [outputs, setOutputs] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [outs, projs] = await Promise.all([
          dbOp('select', 'agent_outputs').catch(() => []),
          dbOp('select', 'projects').catch(() => [])
        ]);
        setOutputs(outs || []);
        setProjects(projs || []);
      } catch (e) {
        console.error('Error fetching dashboard data:', e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Compute metrics
  const totalOutputs = outputs.length;
  const approvedOutputs = outputs.filter(o => o.status === 'approved').length;
  const approvalRate = totalOutputs > 0 ? Math.round((approvedOutputs / totalOutputs) * 100) : 0;
  
  // Agente más usado
  const agentCounts = outputs.reduce((acc: any, curr: any) => {
    acc[curr.agent_name] = (acc[curr.agent_name] || 0) + 1;
    return acc;
  }, {});
  const topAgent = Object.entries(agentCounts).sort((a: any, b: any) => b[1] - a[1])[0]?.[0] || 'N/A';
  
  const pendingOutputs = outputs.filter(o => o.status === 'pending');
  const recentOutputs = [...outputs].sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 10);

  if (isLoading) {
    return <div className="py-20 text-center animate-pulse text-slate font-mono">Cargando métricas...</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
      
      {/* Columna Izquierda: KPIs + Actividad Reciente */}
      <div className="md:col-span-2 space-y-6">
        
        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-navy-2 border border-navy-3 rounded-lg p-4">
            <div className="text-xs text-slate-400 font-mono uppercase mb-2 flex items-center"><Activity size={14} className="mr-1" /> Total Outputs</div>
            <div className="text-2xl font-bold font-mono text-white">{totalOutputs}</div>
          </div>
          <div className="bg-navy-2 border border-navy-3 rounded-lg p-4">
            <div className="text-xs text-slate-400 font-mono uppercase mb-2 flex items-center"><CheckCircle size={14} className="mr-1" /> % Aprobados</div>
            <div className="text-2xl font-bold font-mono text-emerald">{approvalRate}%</div>
          </div>
          <div className="bg-navy-2 border border-navy-3 rounded-lg p-4">
            <div className="text-xs text-slate-400 font-mono uppercase mb-2 flex items-center"><Server size={14} className="mr-1" /> Top Agente</div>
            <div className="text-sm font-bold text-white truncate py-1" title={topAgent}>{topAgent}</div>
          </div>
          <div className="bg-navy-2 border border-navy-3 rounded-lg p-4">
            <div className="text-xs text-slate-400 font-mono uppercase mb-2 flex items-center"><Folder size={14} className="mr-1" /> Proyectos</div>
            <div className="text-2xl font-bold font-mono text-white">{projects.length}</div>
          </div>
        </div>

        {/* Gráfico de distribución de estados simplificado (SVG puro) */}
        <div className="bg-navy-2 border border-navy-3 rounded-lg p-5">
           <h3 className="text-sm font-bold text-slate uppercase tracking-wider mb-6">Distribución QA</h3>
           <div className="space-y-4">
             {['pending', 'approved', 'rejected', 'review'].map(status => {
               const count = outputs.filter(o => o.status === status).length;
               const pct = totalOutputs ? (count / totalOutputs) * 100 : 0;
               let color = 'bg-slate';
               if(status === 'approved') color = 'bg-emerald';
               if(status === 'rejected') color = 'bg-red';
               if(status === 'pending') color = 'bg-amber';
               if(status === 'review') color = 'bg-indigo';

               return (
                 <div key={status} className="flex items-center text-sm">
                   <span className="w-24 text-slate-300 font-mono text-xs">{status}</span>
                   <div className="flex-1 h-2 bg-navy-3 rounded flex items-center overflow-hidden mr-4">
                     <div className={`h-full ${color}`} style={{ width: `${pct}%` }}></div>
                   </div>
                   <span className="w-8 text-right text-xs font-mono">{count}</span>
                 </div>
               )
             })}
           </div>
        </div>

        {/* Actividad Reciente */}
        <div className="bg-navy-2 border border-navy-3 rounded-lg p-5">
          <h3 className="text-sm font-bold text-slate uppercase tracking-wider mb-4">Actividad Reciente</h3>
          <div className="space-y-4">
            {recentOutputs.length === 0 ? <p className="text-slate-500 text-xs text-center py-4">No hay actividad registrada</p> : 
             recentOutputs.map(o => (
               <div key={o.id} className="flex border-l-2 border-navy-4 pl-3 py-1">
                 <div className="flex-1 min-w-0">
                   <div className="text-xs text-slate-400 font-mono mb-1">{o.agent_name} <span className="mx-1">·</span> {new Date(o.created_at).toLocaleDateString()}</div>
                   <div className="text-sm text-white truncate">{o.task}</div>
                 </div>
               </div>
             ))}
          </div>
        </div>
      </div>

      {/* Columna Derecha: Auditoría Pendiente */}
      <div className="md:col-span-1 space-y-6">
        <div className="bg-navy-2 border border-amber/30 rounded-lg p-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-amber"></div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center"><Clock size={16} className="mr-2 text-amber" /> Cola del Auditor</h3>
          
          <div className="space-y-3">
            {pendingOutputs.length === 0 ? (
              <p className="text-slate-500 text-xs text-center py-4">No hay tareas pendientes de auditoría</p>
            ) : (
              pendingOutputs.slice(0, 5).map(o => (
                <div key={o.id} className="bg-navy-3 p-3 rounded-md border border-navy-4">
                  <div className="text-xs font-bold text-amber mb-1">{o.agent_name}</div>
                  <div className="text-xs text-slate-300 truncate mb-3">{o.task}</div>
                  <button onClick={onNavigateToAuditor} className="w-full py-1.5 bg-navy-4 hover:bg-navy-4/80 text-xs font-mono text-white rounded transition-colors">
                    AUDITAR AHORA
                  </button>
                </div>
              ))
            )}
            
            {pendingOutputs.length > 5 && (
              <button onClick={onNavigateToAuditor} className="w-full text-center text-xs text-slate hover:text-white pt-2 transition-colors">
                Ver {pendingOutputs.length - 5} más...
              </button>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};
