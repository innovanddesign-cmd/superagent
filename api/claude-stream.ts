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
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { system, messages, max_tokens = 1500, temperature = 0.7, stream = false } = req.body
  const userId = await validateToken(req.headers.authorization)
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized - Please login first' })
  }

  try {
    if (stream) {
      // Streaming response
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      })

      const stream = await anthropic.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens,
        temperature,
        system,
        messages,
        stream: true,
      })

      for await (const event of stream) {
        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          const text = event.delta.text
          res.write(`data: ${JSON.stringify({ type: 'text', content: text })}\n\n`)
        } else if (event.type === 'message_stop') {
          res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`)
          break
        }
      }
      res.end()
    } else {
      // Non-streaming response (original logic)
      const response = await anthropic.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens,
        temperature,
        system,
        messages,
      })

      return res.status(200).json(response)
    }
  } catch (error: any) {
    console.error('Claude API error:', error)
    if (!res.headersSent) {
      return res.status(500).json({ error: 'Error calling Claude API' })
    } else {
      res.write(`data: ${JSON.stringify({ type: 'error', content: 'Error calling Claude API' })}\n\n`)
      res.end()
    }
  }
}