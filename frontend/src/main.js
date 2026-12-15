import { refreshFeed, renderPosts } from './feed.js'
import { newPost, editPost } from './post-form.js'
import { editProfile } from './profile-form.js'
import { confirmDelete, confirmReset } from './confirm-dialog.js'

document.querySelector('#create').onclick = newPost
document.querySelector('#first-post').onclick = newPost
document.querySelector('#edit-profile').onclick = editProfile
document.querySelector('#reset-button').onclick = confirmReset
document.querySelector('select').onchange = renderPosts

// One listener covers existing cards and any cards rendered later.
document.querySelector('#posts').onclick = event => {
  const button = event.target.closest('[data-action]')
  if (!button) return
  const id = button.closest('article').dataset.id
  if (button.dataset.action === 'edit') editPost(id)
  if (button.dataset.action === 'delete') confirmDelete(id)
}

refreshFeed()
