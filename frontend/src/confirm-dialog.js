import { deletePost, reset } from './api.js'
import { newestFirst, refreshFeed } from './feed.js'
import { openDialog, setSaving, showError } from './dialog.js'

const dialog = document.querySelector('#confirm-dialog')
const form = dialog.querySelector('form')
const submit = form.querySelector('[type=submit]')
let postId

export function confirmDelete(id) {
  postId = id
  form.querySelector('h2').textContent = 'Delete post?'
  form.querySelector('p').textContent = 'This post will be permanently deleted.'
  submit.textContent = 'Delete post'
  openDialog(form)
  form.querySelector('footer [data-close]').focus()
}

export function confirmReset() {
  postId = null
  form.querySelector('h2').textContent = 'Reset demo data?'
  form.querySelector('p').textContent = 'Your changes will be lost. This restores the original demo profile and posts.'
  submit.textContent = 'Reset data'
  openDialog(form)
  form.querySelector('footer [data-close]').focus()
}

form.onsubmit = async event => {
  event.preventDefault()
  if (form.inert) return
  setSaving(form, true)
  try {
    if (postId === null) {
      await reset()
      newestFirst()
      await refreshFeed('Demo data restored.')
    } else {
      await deletePost(postId)
      await refreshFeed('Post deleted.')
    }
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
