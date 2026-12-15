import { RequestError } from './errors.js'

const signatures = { png: '89504e470d0a1a0a', jpeg: 'ffd8ff', webp: '52494646' }

export function validateImage(value, field) {
  if (value === null && field === 'image') return null
  const match = typeof value === 'string' && /^data:image\/(png|jpeg|webp);base64,([a-zA-Z0-9+/]+={0,2})$/.exec(value)
  const message = 'Choose a PNG, JPEG or WebP image.'
  if (!match) throw new RequestError(400, message, field)

  const [, format, encoded] = match
  const bytes = Buffer.from(encoded, 'base64')
  if (bytes.length > 1024 * 1024) throw new RequestError(413, 'Choose an image up to 1 MB.', field)
  const header = bytes.toString('hex', 0, 8)
  if (!header.startsWith(signatures[format])) throw new RequestError(400, message, field)
  if (format === 'webp' && bytes.toString('ascii', 8, 12) !== 'WEBP') {
    throw new RequestError(400, message, field)
  }
  return value
}
