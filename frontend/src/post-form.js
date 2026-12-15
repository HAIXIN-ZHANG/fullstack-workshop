import { createPost, getPost, updatePost } from './api.js'
import { newestFirst, refreshFeed } from './feed.js'
import { openDialog, setSaving, showError } from './dialog.js'
import { imagePicker } from './image.js'

const dialog = document.querySelector('#post-dialog')
const form = dialog.querySelector('form')
const content = form.elements.content
const image = imagePicker(form)
const submit = form.querySelector('[type=submit]')
const title = dialog.querySelector('h2')
let original
let draftKey
let pendingEdit

export function newPost() {
  original = null
  draftKey = crypto.randomUUID() // Reuse this key if the same draft needs a retry.
  title.textContent = 'New post'
  submit.textContent = 'Publish post'
  setLoading(false)
  image.reset()
  openDialog(form)
  content.focus()
}

async function savePost() {
  const data = { content: content.value, image: await image.read() }
  if (!original) {
    await createPost(data, draftKey)
    newestFirst()
    await refreshFeed('Post published.')
    return
  }

  const changes = {}
  if (data.content !== original.content) changes.content = data.content
  if (data.image !== undefined) changes.image = data.image
  if (Object.keys(changes).length) {
    await updatePost(original.id, changes)
    await refreshFeed('Post updated.')
  }
}

form.onsubmit = async event => {
  event.preventDefault()
  if (form.inert || submit.disabled) return
  setSaving(form, true)
  try {
    await savePost()
    dialog.close()
  } catch (error) {
    if (error.status === 404) {
      await refreshFeed(error.message)
      dialog.close()
    } else {
      showError(form, error)
    }
  } finally {
    setSaving(form, false)
  }
}

function setLoading(loading) {
  submit.disabled = loading
  content.closest('label').hidden = loading
  form.querySelector('.media').hidden = loading
  if (!loading) pendingEdit = null
}

export async function editPost(id) {
  title.textContent = 'Loading post…'
  submit.textContent = 'Save changes'
  setLoading(true)
  openDialog(form)

  // Cancel stays available. Ignore a late GET if another form has opened.
  const request = getPost(id)
  pendingEdit = request
  try {
    const post = await request
    if (pendingEdit !== request || !dialog.open) return
    original = post
    title.textContent = 'Edit post'
    content.value = post.content
    image.reset(post.image)
    setLoading(false)
    content.focus()
  } catch (error) {
    if (pendingEdit !== request || !dialog.open) return
    if (error.status === 404) {
      dialog.close()
      await refreshFeed(error.message)
    } else {
      title.textContent = 'Could not load post'
      showError(form, error)
    }
  }
}
