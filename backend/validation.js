import { RequestError } from './errors.js'
import { validateImage } from './image.js'

function checkFields(body, allowed) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new RequestError(400, 'Expected a JSON object.')
  }
  const keys = Object.keys(body)
  if (!keys.length || keys.some(key => !allowed.includes(key))) {
    throw new RequestError(400, 'Check the submitted fields.')
  }
}

function validateContent(content) {
  if (typeof content !== 'string' || !content.trim()) {
    throw new RequestError(400, 'Write something before posting.', 'content')
  }
  if (content.trim().length > 1000) {
    throw new RequestError(400, 'Use at most 1000 characters.', 'content')
  }
  return content.trim()
}

export function validateNewPost(body) {
  checkFields(body, ['content', 'image'])
  const content = validateContent(body.content)
  const image = validateImage(body.image ?? null, 'image')
  return { content, image }
}

export function validatePostChanges(body) {
  checkFields(body, ['content', 'image'])
  const changes = {}
  if ('content' in body) changes.content = validateContent(body.content)
  if ('image' in body) changes.image = validateImage(body.image, 'image')
  return changes
}

export function validateDraftKey(key) {
  if (key !== undefined && !/^[a-zA-Z0-9_-]{1,100}$/.test(key)) {
    throw new RequestError(400, 'Invalid draft key.')
  }
  return key
}

function profileText(value, field, limit) {
  if (typeof value !== 'string') throw new RequestError(400, 'Enter text.', field)
  if (value.trim().length > limit) throw new RequestError(400, 'Use at most ' + limit + ' characters.', field)
  return value.trim()
}

export function profileFields(body) {
  checkFields(body, ['name', 'email', 'bio', 'hobbies', 'avatar'])
  const fields = {}
  if ('name' in body) {
    fields.name = profileText(body.name, 'name', 50)
    if (!fields.name) throw new RequestError(400, 'Enter a name.', 'name')
  }
  if ('bio' in body) fields.bio = profileText(body.bio, 'bio', 180)
  if ('email' in body) {
    fields.email = profileText(body.email, 'email', 120)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
      throw new RequestError(400, 'Enter a valid email address.', 'email')
    }
  }
  if ('hobbies' in body) {
    if (!Array.isArray(body.hobbies) || body.hobbies.length > 6) {
      throw new RequestError(400, 'Add up to 6 interests.', 'hobbies')
    }
    fields.hobbies = body.hobbies.map(value => profileText(value, 'hobbies', 24))
    if (fields.hobbies.includes('')) throw new RequestError(400, 'Enter an interest.', 'hobbies')
  }
  if ('avatar' in body) fields.avatar = validateImage(body.avatar, 'avatar')
  return fields
}
