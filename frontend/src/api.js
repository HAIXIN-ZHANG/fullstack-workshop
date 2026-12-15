async function request(path, method = 'GET', body, headers = {}) {
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch('/api' + path, {
    method, headers, body: JSON.stringify(body)
  }).catch(() => { throw new Error('Cannot reach the server. Check your connection and try again.') })

  if (response.status === 204) return
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    const error = new Error(result?.error?.message || 'Cannot reach the API. Is Express running?')
    error.status = response.status
    error.field = result?.error?.field
    throw error
  }
  return result
}

export async function createPost(data, draftKey) {
  try {
    return await request('/posts', 'POST', data, { 'Idempotency-Key': draftKey })
  } catch (error) {
    // A missing reply does not tell us whether the server wrote the post.
    // A 201 means the server replied, but we could not parse the body to confirm publication.
    if (!error.status || error.status >= 500 || error.status === 201) {
      error.message += ' Publication unconfirmed. Retry this draft to check without duplicating it.'
    }
    throw error
  }
}

export const getPosts = () => request('/posts')
export const getPost = id => request('/posts/' + id)
export const updatePost = (id, data) => request('/posts/' + id, 'PATCH', data)
export const deletePost = id => request('/posts/' + id, 'DELETE')
export const getProfile = () => request('/profile')
export const updateProfile = data => request('/profile', 'PATCH', data)
export const reset = () => request('/reset', 'POST', { confirm: true })
