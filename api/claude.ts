import { Anthropic } from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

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

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { system, messages, max_tokens = 1500, temperature = 0.7 } = req.body

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens,
      temperature,
      system,
      messages,
    })

    return res.status(200).json(response)
  } catch (error: any) {
    console.error('Claude API error:', error)
    return res.status(500).json({ error: 'Error calling Claude API' })
  }
}