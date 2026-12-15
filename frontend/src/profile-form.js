import { updateProfile } from './api.js'
import { profile, refreshFeed } from './feed.js'
import { openDialog, setSaving, showError } from './dialog.js'
import { imagePicker } from './image.js'

const dialog = document.querySelector('#profile-dialog')
const form = dialog.querySelector('form')
const fields = form.elements
const avatar = imagePicker(form)
let original

export function editProfile() {
  original = profile
  openDialog(form)
  fields.name.value = original.name
  fields.email.value = original.email
  fields.bio.value = original.bio
  fields.hobbies.value = original.hobbies.join(', ')
  avatar.reset(original.avatar)
  fields.name.focus()
}

// Compare with the form's starting values. An untouched field might have
// changed in another tab and must not be sent back with a stale value.
async function changedFields() {
  const changes = {}
  for (const key of ['name', 'email', 'bio']) {
    const value = fields[key].value.trim()
    if (value !== original[key]) changes[key] = value
  }
  if (fields.hobbies.value !== original.hobbies.join(', ')) {
    changes.hobbies = fields.hobbies.value.split(',').map(item => item.trim()).filter(Boolean)
  }
  const image = await avatar.read()
  if (image) changes.avatar = image
  return changes
}

form.onsubmit = async event => {
  event.preventDefault()
  if (form.inert) return
  setSaving(form, true)
  try {
    const changes = await changedFields()
    if (Object.keys(changes).length) {
      await updateProfile(changes)
      await refreshFeed('Profile saved.')
    }
    dialog.close()
  } catch (error) {
    showError(form, error)
  } finally {
    setSaving(form, false)
  }
}
