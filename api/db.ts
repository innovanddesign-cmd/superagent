import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

function validateToken(authHeader: string | null): Promise<string | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return Promise.resolve(null)
  }

  const token = authHeader.substring(7)

  return supabase.auth.getUser(token).then(({ data, error }) => {
    if (error || !data.user) return null
    return data.user.id
  })
}

export default async function handler(req: any, res: any) {
  const userId = await validateToken(req.headers.authorization)
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized - Please login first' })
  }

  const { action, table, data, filters, id } = req.body

  if (!action || !table) {
    return res.status(400).json({ error: 'Missing action or table' })
  }

  // Restrict table access to whitelist
  const allowedTables = ['agent_outputs', 'memories', 'projects', 'chat_sessions', 'scheduled_tasks']
  if (!allowedTables.includes(table)) {
    return res.status(403).json({ error: 'Table not allowed' })
  }

  try {
    let result

    switch (action) {
      case 'select': {
        let query = supabase.from(table).select('*')
        if (filters) {
          Object.entries(filters).forEach(([key, value]) => {
            query = query.eq(key, value)
          })
        }
        // Add user filter for RLS tables
        query = query.eq('user_id', userId)
        const { data, error } = await query
        if (error) throw error
        result = data
        break
      }

      case 'insert': {
        const insertData = { ...data, user_id: userId }
        const { data: inserted, error } = await supabase
          .from(table)
          .insert(insertData)
          .select()
        if (error) throw error
        result = inserted
        break
      }

      case 'update': {
        const { data: updated, error } = await supabase
          .from(table)
          .update({ ...data, updated_at: new Date().toISOString() })
          .eq('id', id)
          .eq('user_id', userId) // Only update own records
          .select()
        if (error) throw error
        result = updated
        break
      }

      case 'delete': {
        const { error } = await supabase
          .from(table)
          .delete()
          .eq('id', id)
          .eq('user_id', userId) // Only delete own records
        if (error) throw error
        result = { success: true }
        break
      }

      default:
        return res.status(400).json({ error: 'Invalid action' })
    }

    return res.status(200).json(result)
  } catch (error: any) {
    console.error('DB error:', error)
    return res.status(500).json({ error: error.message })
  }
}