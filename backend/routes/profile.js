import { Router } from 'express'
import { profileFields } from '../validation.js'

export function profileRouter(db) {
  const router = Router()

  router.get('/', async (req, res) => {
    res.json(await db.getProfile())
  })

  router.patch('/', async (req, res) => {
    const changes = profileFields(req.body)
    const profile = await db.updateProfile(changes)
    res.json(profile)
  })

  return router
}
