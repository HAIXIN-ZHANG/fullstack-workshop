import express from 'express'
import { fileURLToPath } from 'node:url'
import { postRouter } from './routes/posts.js'
import { profileRouter } from './routes/profile.js'
import { createDatabase } from './database.js'
import { RequestError, handleError } from './errors.js'

export function createApp(store) {
  const app = express()
  app.use('/api', express.json({ limit: '1500kb' }))
  const db = createDatabase(store)
  app.use('/api/posts', postRouter(db))
  app.use('/api/profile', profileRouter(db))

  app.post('/api/reset', async (req, res) => {
    if (!req.is('application/json') || req.body?.confirm !== true || Object.keys(req.body).length !== 1) {
      throw new RequestError(400, 'Send only { "confirm": true } as JSON to reset the demo.')
    }
    res.json(await store.reset())
  })

  app.use('/api', () => { throw new RequestError(404, 'Unknown API route.') })
  app.use(express.static(fileURLToPath(new URL('../frontend/dist/', import.meta.url))))

  app.use(handleError)
  return app
}
