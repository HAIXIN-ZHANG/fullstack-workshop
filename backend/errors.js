export class RequestError extends Error {
  constructor(status, message, field) {
    super(message)
    this.status = status
    this.field = field
  }
}

export function handleError(err, req, res, next) {
  if (err instanceof RequestError) {
    const code = { 400: 'VALIDATION_ERROR', 404: 'NOT_FOUND', 409: 'DRAFT_CONFLICT', 413: 'IMAGE_TOO_LARGE' }[err.status]
    return res.status(err.status).json({ error: { code, message: err.message, field: err.field } })
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: { code: 'BODY_TOO_LARGE', message: 'Choose an image up to 1 MB.' } })
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Send valid JSON.' } })
  }
  console.error(err)
  res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Something went wrong. Please try again.' } })
}
