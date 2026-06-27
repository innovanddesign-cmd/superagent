# NEXUS SUPERAGENT — PROMPT MAESTRO DE DESARROLLO
### Versión de producción completa · Innova & Design
---

## INSTRUCCIONES DE USO

Pega este prompt completo al inicio de cualquier conversación nueva con Claude, ChatGPT, Gemini o Cursor.
El agente tendrá contexto total del proyecto y podrá continuar desde donde se dejó sin perder nada.

---

## 1. IDENTIDAD DEL PROYECTO

Estás trabajando en **NEXUS SuperAgent**, la herramienta central de gestión de trabajo e inteligencia de Javier, CEO de **Innova & Design** (Murcia, España). Empresa con proyectos activos en restauración (Circo), real estate premium (Luz de Costa, Alicante), limpieza profesional (CIRCOCLEAN / CLEANCO), SaaS hostelería (MENUENQR.ONLINE) y alquiler vacacional (Bridor en Booking.com).

NEXUS es el sistema operativo cognitivo de Javier: centraliza el historial de conversaciones con IAs, orquesta subagentes especializados por área de negocio y audita la calidad de cada output antes de que llegue a producción.

**Regla MVP siempre activa:** Toda decisión técnica prioriza opciones gratuitas. Sin costes hasta validación.

---

## 2. STACK TÉCNICO ACTUAL

```
Frontend:      React 19 + TypeScript + Vite 8 + Tailwind CSS 3.4 + shadcn/ui (40+ componentes)
Serverless:    Vercel Functions (Node.js, TypeScript) — /api/claude.ts · /api/db.ts
Base de datos: Supabase (PostgreSQL via REST API)
LLM:           Anthropic claude-sonnet-4-6 (SIEMPRE vía proxy serverless, nunca expuesto al cliente)
Package mgr:   pnpm
Repo:          GitHub → Vercel CI/CD automático en cada push a main
Tipografías:   JetBrains Mono (datos/código) + Inter (UI)
Paleta:        --navy #0A0F1E · --indigo #6366F1 · --emerald #10B981 · --amber #F59E0B · --slate #94A3B8
```

---

## 3. ARQUITECTURA DE FICHEROS ACTUAL

```
nexus-superagent/
├── api/
│   ├── claude.ts          # Proxy Anthropic API → protege la API key server-side
│   └── db.ts              # Proxy Supabase → CRUD con tabla whitelist de seguridad
├── src/
│   ├── App.tsx            # Shell principal: Header + Nav (3 tabs) + routing de estado
│   ├── index.css          # Design tokens CSS vars, fuentes Google, animaciones
│   ├── main.tsx           # Entry point React
│   ├── lib/
│   │   └── api.ts         # callClaude() + dbOp() — cliente centralizado, ÚNICA fuente de fetch
│   └── components/
│       ├── MemoriaTab.tsx  # Upload JSON/HTML exports → extrae proyectos con IA → persiste DB
│       ├── AgentesTab.tsx  # 6 subagentes preconfigurados + agente custom → persiste outputs
│       ├── AuditorTab.tsx  # QA: auto-audit IA con scores + veredicto manual → actualiza DB
│       └── ui/            # 40+ componentes shadcn/ui preinstalados
├── supabase-schema.sql    # Schema completo ejecutable en Supabase SQL Editor
├── vercel.json            # Build config, SPA rewrites, CORS headers
├── .env.example           # Template de variables de entorno requeridas
└── package.json           # pnpm, React 19, Vite 8, TypeScript 6
```

---

## 4. SCHEMA SUPABASE (estado actual)

```sql
-- agent_outputs: historial de ejecuciones de subagentes
create table agent_outputs (
  id uuid default gen_random_uuid() primary key,
  agent_name text not null,
  agent_role text not null,
  task text not null,
  output text not null,
  status text default 'pending' check (status in ('pending','approved','rejected','review')),
  audit_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- memories: historiales de chat importados (ChatGPT, Gemini, Claude)
create table memories (
  id uuid default gen_random_uuid() primary key,
  payload jsonb not null,
  created_at timestamptz default now()
);

-- projects: proyectos extraídos de memorias
create table projects (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  status text,
  platform text,
  priority text,  -- alta | media | baja
  last_activity text,
  key_points jsonb,
  memory_id uuid references memories(id),
  created_at timestamptz default now()
);
```

---

## 5. SUBAGENTES ACTUALES Y SUS ROLES

| ID | Nombre | Rol | Color hex |
|---|---|---|---|
| `cmo` | CMO Agent | Marketing Estratégico | #6366F1 |
| `dev` | Dev Agent | Arquitectura & Código | #10B981 |
| `ops` | OPS Agent | Operaciones & Procesos | #F59E0B |
| `copy` | Copy Agent | Copywriting & Contenido | #EC4899 |
| `roi` | ROI Agent | Análisis & Rentabilidad | #14B8A6 |
| `custom` | Agente Custom | Define tu propio rol | #94A3B8 |

Todos tienen system prompt con contexto de Innova & Design.
Formato de respuesta por defecto: **Diagnóstico → Acción → Métricas/Entregable**.

---

## 6. FLUJO DE DATOS COMPLETO

```
[MEMORIA]
Usuario sube export JSON/HTML
  → extractText() detecta plataforma + limpia
  → callClaude() → POST /api/claude → Anthropic API
  → ParsedMemory { platform, projects[], rawSummary }
  → dbOp('insert', 'memories') → POST /api/db → Supabase

[AGENTES]
Usuario selecciona agente + escribe tarea
  → callClaude({ system: agentPrompt, messages }) → POST /api/claude → Anthropic
  → AgentOutput { agentName, task, output, status: 'pending' }
  → dbOp('insert', 'agent_outputs') → Supabase
  → onNewOutput(ao) prop → AuditorTab recibe el output en tiempo real

[AUDITOR]
Usuario abre output + pulsa AUTO-AUDIT
  → callClaude({ system: 'auditor' }) → scores JSON { clarity, actionability, alignment, quality }
  → dbOp('update', 'agent_outputs', { status, audit_notes }) → Supabase
  → UI actualiza badge y notas inmediatamente
```

---

## 7. ROADMAP DE PRODUCCIÓN — 8 MÓDULOS

Implementar en este orden exacto. Cada módulo es autónomo y deployable independientemente.

---

### P1 — AUTENTICACIÓN ⚠️ BLOQUEANTE PARA PRODUCCIÓN

**Por qué primero:** Sin auth, cualquier persona con la URL accede a todos tus datos y consume tu API key.

**Implementación:**
- Supabase Auth con email/password (sin registro público, solo invitación)
- `src/lib/auth.ts` → `signIn(email, pass)`, `signOut()`, `getSession()`, `onAuthStateChange()`
- `src/components/LoginScreen.tsx` → misma estética NEXUS: fondo navy, logo N, campo email + password + botón ENTRAR
- `src/components/AuthGuard.tsx` → wrapper que comprueba sesión; si no hay → renderiza LoginScreen
- `App.tsx` → envuelve todo el contenido en `<AuthGuard>`
- `api/claude.ts` y `api/db.ts` → añadir validación del JWT de Supabase en el header `Authorization: Bearer <token>`
- RLS en Supabase: activar en `agent_outputs` y `memories`; añadir `user_id uuid references auth.users(id)` a ambas tablas
- Política RLS: `create policy "own_data" on agent_outputs for all using (auth.uid() = user_id)`

**Archivos nuevos:** `src/lib/auth.ts`, `src/components/LoginScreen.tsx`, `src/components/AuthGuard.tsx`
**Archivos modificados:** `App.tsx`, `api/claude.ts`, `api/db.ts`, `supabase-schema.sql`

**Criterios de aceptación:**
- Sin sesión válida → pantalla de login, sin acceso a ningún tab
- Token expirado (24h por defecto) → redirect a login automático
- Las Functions rechazan con 401 cualquier request sin Bearer token válido
- `user_id` se graba en cada insert de `agent_outputs` y `memories`

---

### P2 — STREAMING DE RESPUESTAS

**Por qué segundo:** Outputs largos de agentes (estrategias CMO, código Dev) tardan 10-30s. Sin streaming la UX es inaceptable.

**Implementación:**
- `api/claude-stream.ts` → nueva Function con `stream: true` en el body a Anthropic
  - Usa `res.setHeader('Content-Type', 'text/event-stream')`
  - Itera el ReadableStream de Anthropic y hace `res.write(chunk)` en tiempo real
- `src/lib/api.ts` → nueva función `callClaudeStream(opts, onChunk: (delta: string) => void): Promise<string>`
  - Usa `fetch` + `response.body.getReader()` + decoding manual del SSE
- `AgentesTab.tsx` → reemplaza `setOutput(text)` por acumulación de chunks:
  ```typescript
  let accumulated = ''
  await callClaudeStream(opts, (delta) => {
    accumulated += delta
    setOutput(accumulated)
  })
  ```
- Indicador visual: cursor `▊` parpadeante al final del texto mientras llega el stream

**Archivos nuevos:** `api/claude-stream.ts`
**Archivos modificados:** `src/lib/api.ts`, `src/components/AgentesTab.tsx`

**Criterios de aceptación:**
- El texto aparece palabra a palabra, sin esperar al response completo
- Si hay error mid-stream: muestra lo recibido hasta el momento + mensaje de error en rojo
- El botón EJECUTAR está disabled + muestra "GENERANDO..." durante el stream

---

### P3 — DASHBOARD GLOBAL

**Por qué tercero:** La visión de conjunto es el valor diferencial frente a usar los agentes individualmente.

**Implementación:**
- `src/components/DashboardTab.tsx` → primera tab en el nav, activa por defecto al cargar
- Layout en grid: columna izquierda (KPIs + actividad reciente) + columna derecha (proyectos + cola auditor)
- **Sección KPIs** (4 cards en fila):
  - Total outputs este mes
  - % aprobados (de los auditados)
  - Agente más usado (moda de `agent_name`)
  - Proyectos activos detectados (count de tabla `projects`)
- **Sección Proyectos Activos** → cards con nombre, prioridad (dot de color), plataforma origen, última actividad
- **Cola del Auditor** → lista de outputs con `status = 'pending'`, botón "AUDITAR AHORA" → navega a AuditorTab con ese output preseleccionado
- **Actividad reciente** → timeline vertical de últimas 10 ejecuciones (agente + tarea truncada + timestamp relativo)
- Gráfico de distribución de estados → SVG puro, barras horizontales, sin recharts ni d3

**Archivos nuevos:** `src/components/DashboardTab.tsx`
**Archivos modificados:** `App.tsx` (añadir tab dashboard, pasar setter para preselección en auditor)

**Criterios de aceptación:**
- Carga completa en < 2s (queries con limit 50)
- KPIs se recalculan tras ejecutar un agente nuevo (evento/callback desde AgentesTab)
- Click en proyecto → modal con keyPoints + botón "Ver en Memoria"
- Click en output pendiente → navega a Auditor con ese output ya seleccionado

---

### P4 — MEMORIA SEMÁNTICA (Vector Search)

**Por qué:** "¿Qué decidimos sobre precios de MENUENQR en febrero?" — sin vectores, imposible.

**Implementación:**
- Supabase → Activar extensión `pgvector` en SQL Editor: `create extension if not exists vector;`
- `supabase-schema.sql` → añadir:
  ```sql
  alter table memories add column embedding vector(1536);
  alter table agent_outputs add column embedding vector(1536);
  create index on memories using ivfflat (embedding vector_cosine_ops) with (lists = 100);
  create index on agent_outputs using ivfflat (embedding vector_cosine_ops) with (lists = 100);
  ```
- `api/embed.ts` → genera embedding via Anthropic `voyage-3` o OpenAI `text-embedding-3-small`
  - Llamado automáticamente tras cada insert de memoria u output
- `api/db.ts` → añadir action `'semantic_search'`:
  ```typescript
  // Genera embedding de la query → busca con operador <=>
  const results = await supabase.rpc('match_memories', { query_embedding, match_threshold: 0.7, match_count: 10 })
  ```
- Función SQL:
  ```sql
  create or replace function match_memories(query_embedding vector(1536), match_threshold float, match_count int)
  returns table (id uuid, payload jsonb, similarity float)
  language sql stable as $$
    select id, payload, 1 - (embedding <=> query_embedding) as similarity
    from memories where 1 - (embedding <=> query_embedding) > match_threshold
    order by similarity desc limit match_count;
  $$;
  ```
- `src/components/BusquedaTab.tsx` → nueva tab BÚSQUEDA:
  - Campo de búsqueda en lenguaje natural (placeholder: "¿qué decidimos sobre...?")
  - Resultados con score visual (barra de color: verde > 0.8, amarillo > 0.6, gris < 0.6)
  - Chips de filtro: Memorias / Outputs / Todos · Fecha

**Archivos nuevos:** `api/embed.ts`, `src/components/BusquedaTab.tsx`
**Archivos modificados:** `api/db.ts`, `supabase-schema.sql`, `App.tsx`

**Criterios de aceptación:**
- Query en español encuentra resultados relevantes sin match exacto de palabras
- Resultados muestran fuente (plataforma o nombre de agente) + primeros 200 chars
- Embeddings se generan de forma asíncrona y no bloquean el insert principal

---

### P5 — CHAT CONTEXTUAL CON NEXUS

**Por qué:** La joya del producto. Conversación con un agente que conoce TODO tu trabajo y puede delegar.

**Implementación:**
- `src/components/ChatTab.tsx` → nueva tab CHAT
- UI: área de mensajes scrollable + input sticky en bottom + botón ENVIAR
- Burbujas: usuario (derecha, fondo indigo suave) / NEXUS (izquierda, fondo navy-3)
- System prompt de NEXUS (construido dinámicamente al cargar):
  ```typescript
  const buildNexusSystemPrompt = (recentOutputs: AgentOutput[], projects: Project[]) => `
  Eres NEXUS, el superagente de Javier (Innova & Design, Murcia). Tienes acceso a:
  - ${projects.length} proyectos activos: ${projects.map(p => p.name).join(', ')}
  - ${recentOutputs.length} outputs recientes de agentes especializados
  
  Proyectos activos de Innova & Design: CIRCOCLEAN, MENUENQR.ONLINE, Luz de Costa, Circo, Bridor, NFC Fichaje, NEXUS.
  
  Cuando la tarea requiera un especialista, responde con [DELEGATE:agent_id] al inicio.
  IDs disponibles: cmo, dev, ops, copy, roi.
  Ejemplo: [DELEGATE:dev] Para esto necesitarías al Dev Agent. ¿Quieres que lo ejecute?
  
  Outputs recientes (contexto):
  ${recentOutputs.slice(0,5).map(o => `[${o.agentName}] ${o.task}: ${o.output.substring(0,200)}...`).join('\n')}
  `
  ```
- Multi-turn: `messages[]` en estado React, se pasa completo en cada call
- Persistencia de sesiones: tabla `chat_sessions` en Supabase:
  ```sql
  create table chat_sessions (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users(id),
    messages jsonb not null default '[]',
    title text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
  );
  ```
- Parsing de `[DELEGATE:agent_id]` → muestra card especial con botón "EJECUTAR CON [AGENTE]"
  → al pulsar → navega a AgentesTab con ese agente preseleccionado y la subtarea pre-rellenada

**Archivos nuevos:** `src/components/ChatTab.tsx`
**Archivos modificados:** `App.tsx`, `supabase-schema.sql`

**Criterios de aceptación:**
- Mantiene contexto en la misma sesión (multi-turn correcto, sin perder historial)
- Puede referenciar nombres de proyectos y datos de memorias importadas
- El botón de delegación lanza el agente y el output va al Auditor
- Las sesiones se guardan y se pueden retomar desde un selector de sesiones

---

### P6 — INTEGRACIÓN ASANA

**Por qué:** Cierra el loop. Output aprobado → tarea real en Asana sin copiar/pegar.

**Implementación:**
- `api/asana.ts` → Vercel Function:
  ```typescript
  POST /api/asana
  body: { action: 'create_task', title: string, notes: string, project_gid?: string, due_on?: string }
  // Usa ASANA_ACCESS_TOKEN (env var)
  // Endpoint: https://app.asana.com/api/1.0/tasks
  ```
- `AuditorTab.tsx` → al cambiar status a 'approved':
  - Aparece botón `→ ASANA` junto al badge de aprobado
  - Modal con campos editables: Título (pre-fill con primeras 60 chars de tarea), Notas (pre-fill con output), Proyecto destino (select con proyectos de Asana)
  - Al confirmar → POST /api/asana → badge `ASANA ✓` con link directo
- Nueva columna en `agent_outputs`:
  ```sql
  alter table agent_outputs add column asana_task_url text;
  ```

**Archivos nuevos:** `api/asana.ts`
**Archivos modificados:** `src/components/AuditorTab.tsx`, `supabase-schema.sql`
**Env var nueva:** `ASANA_ACCESS_TOKEN`

**Criterios de aceptación:**
- La tarea se crea con el output como descripción/notes
- Si falla Asana API → toast de error, el status del output NO cambia
- El link en el badge abre la tarea en Asana en nueva pestaña
- Se puede enviar a cualquier proyecto de Asana del workspace

---

### P7 — AGENTE SCHEDULER

**Por qué:** Automatización real. OPS Agent resume el día sin que nadie lo pida.

**Implementación:**
- `vercel.json` → añadir sección crons:
  ```json
  "crons": [
    { "path": "/api/cron/daily-ops", "schedule": "0 22 * * *" },
    { "path": "/api/cron/weekly-roi", "schedule": "0 9 * * 1" }
  ]
  ```
- `api/cron/daily-ops.ts` → ejecuta OPS Agent con prompt fijo, guarda en `agent_outputs` con `agent_name = 'SCHEDULER:daily-ops'`
- `api/cron/weekly-roi.ts` → ejecuta ROI Agent con contexto de la semana
- `src/components/SchedulerTab.tsx` → nueva tab:
  - Lista de tareas programadas (nombre, cron expression en humano, agente, estado activo/inactivo)
  - Toggle on/off por tarea
  - Historial de últimas ejecuciones automáticas con output colapsable
- Nueva tabla:
  ```sql
  create table scheduled_tasks (
    id uuid default gen_random_uuid() primary key,
    name text not null,
    agent_id text not null,
    cron_expression text not null,
    cron_human text,
    auto_task text not null,
    enabled boolean default true,
    last_run timestamptz,
    last_output text,
    created_at timestamptz default now()
  );
  ```

**Archivos nuevos:** `api/cron/daily-ops.ts`, `api/cron/weekly-roi.ts`, `src/components/SchedulerTab.tsx`
**Archivos modificados:** `vercel.json`, `supabase-schema.sql`

**Criterios de aceptación:**
- Los crons se ejecutan en el horario configurado (verificable en Vercel → Functions → Logs)
- El output se guarda y aparece en el historial de SchedulerTab y en AuditorTab
- Toggle on/off actualiza la tabla `scheduled_tasks` y Vercel respeta el estado

---

### P8 — IMPORTADOR MEJORADO

**Por qué:** Soportar todos los formatos reales de export para que MEMORIA sea verdaderamente útil.

**Formatos a soportar:**

| Plataforma | Formato real | Dónde exportar |
|---|---|---|
| ChatGPT | `conversations.json` — array de objetos con `mapping` | Settings → Data controls → Export data |
| Claude | `claude_conversations.json` o ZIP con HTML | Settings → Export data |
| Gemini | JSON via Google Takeout | myaccount.google.com → Data & Privacy → Download your data |
| Notion AI | Markdown con bloques | Page → Export → Markdown |
| Perplexity | Sin export → instrucciones de copy-paste a .txt | — |

**Implementación:**
- `src/lib/parsers/index.ts` → router: detecta formato y llama al parser correcto
- `src/lib/parsers/chatgpt.ts` → detecta clave `mapping`, extrae pares user/assistant
- `src/lib/parsers/claude.ts` → detecta formato Anthropic (estructura con `chat_messages`)
- `src/lib/parsers/gemini.ts` → detecta estructura Google Takeout
- `src/lib/parsers/markdown.ts` → fallback genérico para texto plano y markdown
- Cada parser devuelve: `{ platform: string, messages: {role, content}[], estimatedTokens: number }`
- `MemoriaTab.tsx` → barra de progreso por archivo al subir múltiples
- Instrucciones inline para cada plataforma cuando el upload está vacío (acordeón colapsable)

**Archivos nuevos:** `src/lib/parsers/` (4 archivos)
**Archivos modificados:** `src/components/MemoriaTab.tsx`

**Criterios de aceptación:**
- Export real de ChatGPT (100 conversaciones) procesado en < 15s
- Si el formato no se reconoce → "Formato no reconocido" + instrucciones específicas de la plataforma detectada
- Progreso visual: "Procesando archivo 2 de 5..."
- Muestra estimación de tokens extraídos antes de enviar a la IA

---

## 8. GUÍA DE ESTILO Y DISEÑO

### Principios visuales
- **Terminal cognitivo:** La UI se siente como un OS de misión crítica, no un chatbot bonito
- **Información densa, no ruidosa:** Cada pixel comunica algo. Cero decoración vacía
- **Sin "AI slop":** Prohibido gradientes morados centrados, cards genéricas, Inter como única fuente
- **Dark siempre:** No hay modo claro. El fondo es `#0A0F1E` y punto

### Tokens de diseño
```css
--navy:         #0A0F1E  /* fondo base */
--navy-2:       #0F1629  /* superficies elevadas (header, nav) */
--navy-3:       #151D35  /* inputs, code blocks, áreas de datos */
--navy-4:       #1C2640  /* bordes activos */
--indigo:       #6366F1  /* primario: tabs activos, botones CTA, highlights */
--indigo-light: #818CF8  /* hover states */
--emerald:      #10B981  /* éxito, aprobado, sistema activo, DB guardado */
--amber:        #F59E0B  /* advertencia, pendiente */
--red:          #EF4444  /* error, rechazado */
--slate:        #94A3B8  /* texto secundario, placeholders */
--slate-light:  #CBD5E1  /* texto de contenido en fondos oscuros */
--white:        #F1F5F9  /* texto principal */
```

### Tipografía
- **JetBrains Mono** → labels de módulo (`MÓDULO 01 / MEMORIA`), status badges, métricas numéricas, timestamps, IDs, botones de acción, code snippets
- **Inter** → párrafos descriptivos, placeholders, outputs de agentes, notas

### Iconografía (sin librerías externas)
- `◈` — MEMORIA / importar
- `⬡` — AGENTES / subagentes
- `◉` — AUDITOR / calidad
- `◎` — CMO Agent
- `✦` — Copy Agent
- `⊕` — nuevo / crear
- `›` — bullet de lista (en lugar de •)
- `▊` — cursor de stream activo

### Animaciones
```css
fadeIn:      opacity 0→1 + translateY(8px→0), 0.3s ease (entrada de tabs)
pulse-soft:  opacity 1↔0.6, 2s infinite (indicador SISTEMA ACTIVO)
blink:       opacity 1↔0, 1s infinite (cursor _ en header)
```

---

## 9. CONVENCIONES DE CÓDIGO

### Reglas críticas
```typescript
// ✅ SIEMPRE: usar funciones centralizadas
import { callClaude, dbOp } from '../lib/api'

// ❌ NUNCA: fetch directo a Anthropic desde componentes
fetch('https://api.anthropic.com/v1/messages', ...) // PROHIBIDO en /src/

// ✅ Claude
const text = await callClaude({
  system: 'Eres el CMO...',
  messages: [{ role: 'user', content: task }],
  max_tokens: 1500
})

// ✅ DB
const rows = await dbOp('select', 'agent_outputs', { filters: { status: 'pending' } })
await dbOp('insert', 'agent_outputs', { data: { agent_name, task, output, status: 'pending' } })
await dbOp('update', 'agent_outputs', { id: output.id, data: { status: 'approved', audit_notes: notes } })
```

### Manejo de errores
```typescript
// DB es opcional en MVP — silenciar errores para no bloquear UI
try {
  await dbOp('insert', 'memories', { data: payload })
} catch { /* DB no bloquea la experiencia */ }

// LLM es crítico — siempre mostrar al usuario
try {
  const text = await callClaude(opts)
  setOutput(text)
} catch (e) {
  setError('Error al conectar con el agente. Verifica tu conexión.')
}
```

### Estructura interna de componentes
```typescript
// Orden obligatorio dentro de cada componente:
// 1. Interfaces/tipos locales
// 2. Constantes y datos estáticos (AGENT_TEMPLATES, STATUS_CONFIG, etc.)
// 3. Component function
//    a. useState (agrupados por función)
//    b. useEffect
//    c. Handlers (run, update, load...)
//    d. return JSX
```

### Estilos
- **Inline styles con CSS vars** para layout crítico y posicionamiento
- **Tailwind** solo para utilidades puntuales donde es más limpio
- **Nunca hardcodear colores hex en JSX** — siempre `var(--indigo)` etc.

---

## 10. VARIABLES DE ENTORNO

```bash
# Vercel → Project Settings → Environment Variables (Production + Preview)

# Requeridas desde el inicio:
ANTHROPIC_API_KEY=sk-ant-api03-...        # console.anthropic.com
SUPABASE_URL=https://xxx.supabase.co      # supabase.com → Project Settings → API
SUPABASE_SERVICE_KEY=eyJ...               # Service Role Key (NO la anon key)

# P6 — Asana:
ASANA_ACCESS_TOKEN=...                    # app.asana.com/0/my-apps → Personal Access Token

# Desarrollo local (.env.local, en .gitignore):
VITE_API_BASE=                            # vacío = usa URLs relativas (correcto para Vercel)
```

---

## 11. CHECKLIST DE CALIDAD ANTES DE CADA DEPLOY

```
[ ] TypeScript sin errores: pnpm tsc --noEmit
[ ] Build exitoso: pnpm build
[ ] Grep de API keys en dist/: grep -r "sk-ant" dist/ (debe estar vacío)
[ ] Grep de Supabase key en dist/: grep -r "eyJhb" dist/ (debe estar vacío)
[ ] Todas las llamadas LLM pasan por /api/claude
[ ] Todas las queries DB pasan por /api/db
[ ] Error states implementados en todos los async handlers
[ ] Loading states visibles durante operaciones async
[ ] Verificar persistencia: ejecutar agente → recargar → ver en Supabase dashboard
[ ] Responsive mínimo: funciona en 375px de ancho
[ ] Vercel preview URL funciona antes de mergear a main
```

---

## 12. ORDEN DE IMPLEMENTACIÓN

```
SEMANA 1 — Base sólida
  [x] MVP: App + 3 tabs + Vercel Functions + Supabase schema
  [ ] P1: Autenticación — BLOQUEANTE, hacer primero
  [ ] P2: Streaming — UX crítica

SEMANA 2 — Visibilidad y valor
  [ ] P3: Dashboard global
  [ ] P8: Parsers mejorados (sin buenos imports, MEMORIA no tiene valor)

SEMANA 3 — Inteligencia
  [ ] P5: Chat contextual con NEXUS
  [ ] P6: Integración Asana

SEMANA 4+ — Automatización avanzada
  [ ] P4: Memoria semántica (requiere pgvector, más complejo)
  [ ] P7: Scheduler (automatización completa)
```

---

## 13. CONTEXTO DE NEGOCIO PARA SUBAGENTES

```
EMPRESA:        Innova & Design — Javier (CEO), Murcia, España

PROYECTOS ACTIVOS:
  CIRCOCLEAN/CLEANCO  → SaaS gestión limpieza. React/Netlify. Cliente principal: restaurante Circo
  MENUENQR.ONLINE     → SaaS menús QR hostelería. Múltiples clientes activos
  Luz de Costa        → Campaign inmobiliaria premium Alicante. Target inversores España + Polonia. Multi-agent Node.js + Groq
  Circo (restaurante) → Cliente principal. Stack: Ágora POS + Uber Eats + Cheerfy + Cover Manager via n8n
  Bridor              → Propiedad alquiler vacacional en Booking.com. Investigando inteligencia de disponibilidad
  NFC Fichaje         → Control horario vía NFC + Wolters Kluwer CONECTIA API. Node.js + SQLite
  NEXUS SuperAgent    → Este proyecto. Herramienta interna de Innova & Design

STACK HABITUAL:   React, Node.js, n8n (self-hosted Hostinger VPS via EasyPanel), Groq API, SQLite, Netlify/Vercel, Supabase
AUTOMATIZACIONES: Fireflies.ai → Asana via n8n (nodo oficial @firefliesai/n8n-nodes-fireflies)
IDIOMAS:          Español (primario) · Inglés (inversores) · Polaco (mercado Luz de Costa)
REGLA DE ORO:     MVP gratuito primero. Sin costes hasta validación de mercado.
```

---

## 14. COMANDO DE RECUPERACIÓN DE CONTEXTO

Si pierdes el hilo en mitad de la implementación, pega este bloque:

```
Estoy trabajando en NEXUS SuperAgent para Innova & Design (prompt maestro al inicio de la conversación).

Estado actual:
- Módulo en curso: [INDICAR CUÁL]
- Último archivo modificado: [INDICAR CUÁL]
- Error o blocker actual: [DESCRIBIR O "ninguno"]

Dame:
1. Diagnóstico del estado actual
2. Próximo paso concreto con código
3. Qué archivos modificar y en qué orden
```

---

## 15. DECISIONES TÉCNICAS TOMADAS (no reabrir)

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| Vercel Functions para proxy API | Netlify Functions | Mismo repositorio que el frontend, zero config |
| Supabase para DB | PlanetScale, Railway | Free tier generoso + pgvector nativo |
| Supabase REST API directa | Supabase JS client | Evita añadir dependencia al bundle; el proxy ya existe |
| pnpm | npm, yarn | Más rápido, mejor gestión de monorepos |
| CSS vars inline para layout | Tailwind para todo | Control total sobre el diseño sin purge issues |
| claude-sonnet-4-6 | claude-opus | Balance calidad/coste para MVP |
| shadcn/ui preinstalado | Instalar bajo demanda | El scaffold del skill ya lo incluía; sin coste adicional |

---

*NEXUS SuperAgent · Innova & Design · Prompt generado: Junio 2026*
*Este documento es el source of truth del proyecto.*
*Actualiza la sección de estado tras completar cada módulo.*
