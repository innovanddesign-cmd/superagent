import React, { useState } from 'react'
import { AuthGuard } from './components/AuthGuard'
import { signOut } from './lib/auth'
import { AgentesTab } from './components/AgentesTab'
import { DashboardTab } from './components/DashboardTab'

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'memoria' | 'agentes' | 'auditor'>('dashboard')

  return (
    <AuthGuard>
      <div className="min-h-screen bg-navy-2 text-white">
        <header className="bg-navy-1 border-b border-navy-3 p-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-indigo rounded-lg flex items-center justify-center">
                <span className="font-bold">N</span>
              </div>
              <h1 className="text-lg font-semibold tracking-wide">NEXUS SuperAgent</h1>
            </div>

            <div className="flex items-center space-x-6 text-sm font-medium">
              <button 
                onClick={() => setActiveTab('dashboard')}
                className={`py-2 border-b-2 transition-colors ${activeTab === 'dashboard' ? 'border-indigo text-indigo-light' : 'border-transparent text-slate hover:text-white'}`}
              >
                ◱ DASHBOARD
              </button>
              <button 
                onClick={() => setActiveTab('memoria')}
                className={`py-2 border-b-2 transition-colors ${activeTab === 'memoria' ? 'border-indigo text-indigo-light' : 'border-transparent text-slate hover:text-white'}`}
              >
                ◈ MEMORIA
              </button>
              <button 
                onClick={() => setActiveTab('agentes')}
                className={`py-2 border-b-2 transition-colors ${activeTab === 'agentes' ? 'border-indigo text-indigo-light' : 'border-transparent text-slate hover:text-white'}`}
              >
                ⬡ AGENTES
              </button>
              <button 
                onClick={() => setActiveTab('auditor')}
                className={`py-2 border-b-2 transition-colors ${activeTab === 'auditor' ? 'border-indigo text-indigo-light' : 'border-transparent text-slate hover:text-white'}`}
              >
                ◉ AUDITOR
              </button>

              <div className="w-px h-4 bg-navy-3 mx-2"></div>
              
              <button 
                onClick={() => signOut()}
                className="text-slate hover:text-red transition-colors text-xs font-mono uppercase"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto p-6 mt-6">
          {activeTab === 'dashboard' && (
             <DashboardTab onNavigateToAuditor={() => setActiveTab('auditor')} />
          )}

          {activeTab === 'memoria' && (
            <div className="text-center py-20 text-slate">
              <h3 className="text-lg font-mono">/MÓDULO: MEMORIA</h3>
              <p className="text-xs mt-2 text-slate-400 opacity-60">(En desarrollo - Fase MVP)</p>
            </div>
          )}
          
          {activeTab === 'agentes' && (
             <AgentesTab />
          )}

          {activeTab === 'auditor' && (
            <div className="text-center py-20 text-slate">
              <h3 className="text-lg font-mono">/MÓDULO: AUDITORÍA QA</h3>
              <p className="text-xs mt-2 text-slate-400 opacity-60">(En desarrollo - Fase MVP)</p>
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  )
}

export default App