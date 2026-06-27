import { getSession } from './auth';

export type ClaudeOptions = {
  system: string;
  messages: Array<{ role: string; content: string }>;
  max_tokens?: number;
  temperature?: number;
};

export const callClaude = async (opts: ClaudeOptions): Promise<string> => {
  const session = await getSession();
  if (!session) throw new Error('No authenticated session');

  const url = import.meta.env.VITE_API_BASE ? `${import.meta.env.VITE_API_BASE}/api/claude` : '/api/claude';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
    },
    body: JSON.stringify(opts),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Error al conectar con Claude');
  }

  const data = await response.json();
  if (data.content && data.content.length > 0) {
    return data.content[0].text;
  }
  return '';
};

export const callClaudeStream = async (
  opts: ClaudeOptions,
  onChunk: (delta: string) => void
): Promise<void> => {
  const session = await getSession();
  if (!session) throw new Error('No authenticated session');

  const url = import.meta.env.VITE_API_BASE ? `${import.meta.env.VITE_API_BASE}/api/claude-stream` : '/api/claude-stream';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ ...opts, stream: true }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Error al conectar con Claude');
  }
  
  if (!response.body) throw new Error('No readable stream');

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunkStr = decoder.decode(value, { stream: true });
    
    // El stream puede enviar múltiples 'data: {...}\n\n' agrupados
    const lines = chunkStr.split('\n');
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const dataStr = line.replace('data: ', '').trim();
        if (!dataStr) continue;
        
        try {
          const parsed = JSON.parse(dataStr);
          if (parsed.type === 'text') {
            onChunk(parsed.content);
          } else if (parsed.type === 'error') {
            throw new Error(parsed.content);
          }
        } catch (e) {
          // pass on invalid json mostly
        }
      }
    }
  }
};

export type DbAction = 'select' | 'insert' | 'update' | 'delete';

export const dbOp = async (
  action: DbAction,
  table: string,
  options: { data?: any; filters?: any; id?: string } = {}
) => {
  const session = await getSession();
  if (!session) throw new Error('No authenticated session');

  const url = import.meta.env.VITE_API_BASE ? `${import.meta.env.VITE_API_BASE}/api/db` : '/api/db';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      action,
      table,
      ...options,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Error en operación de base de datos');
  }

  return response.json();
};
