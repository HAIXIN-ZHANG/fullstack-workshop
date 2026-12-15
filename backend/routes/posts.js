import { Router } from 'express'
import { validateNewPost, validatePostChanges, validateDraftKey } from '../validation.js'

export function postRouter(db) {
  const router = Router()

  router.get('/', async (req, res) => {
    res.json(await db.getPosts())
  })

  router.get('/:id', async (req, res) => {
    res.json(await db.getPost(req.params.id))
  })

  router.post('/', async (req, res) => {
    const fields = validateNewPost(req.body)
    const key = validateDraftKey(req.get('Idempotency-Key'))
    const post = await db.createPost(fields, key)
    res.status(201).json(post)
  })

  router.patch('/:id', async (req, res) => {
    const changes = validatePostChanges(req.body)
    const post = await db.updatePost(req.params.id, changes)
    res.json(post)
  })

  router.delete('/:id', async (req, res) => {
    await db.deletePost(req.params.id)
    res.sendStatus(204)
  })

  return router
}
