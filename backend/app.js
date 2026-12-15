import express from 'express'
import { fileURLToPath } from 'node:url'
import { postRouter } from './routes/posts.js'
import { profileRouter } from './routes/profile.js'
import { createDatabase } from './database.js'
import { RequestError, handleError } from './errors.js'

export function createApp(store) {
  const app = express()
  // express.json() treats an empty body as {}. Only an explicit {} should erase edits.
  app.post('/api/reset', express.text({ type: 'application/json', limit: '1500kb' }), async (req, res) => {
    if (req.body?.replace(/[ \t\r\n]/g, '') !== '{}') {
      throw new RequestError(400, 'Send an empty JSON object to reset the demo.')
    }
    res.json(await store.reset())
  })

  app.use('/api', express.json({ limit: '1500kb' }))
  const db = createDatabase(store)
  app.use('/api/posts', postRouter(db))
  app.use('/api/profile', profileRouter(db))

  app.use('/api', () => { throw new RequestError(404, 'Unknown API route.') })
  app.use(express.static(fileURLToPath(new URL('../frontend/dist/', import.meta.url))))

  app.use(handleError)
  return app
}
