import { getPosts, getProfile } from './api.js'

const list = document.querySelector('#posts')
const template = document.querySelector('#post-card')
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

const order = document.querySelector('select')
const notice = document.querySelector('#notice')
const status = document.querySelector('#load-status')
let timer
let latestRefresh = 0
let posts = []
export let profile

export function newestFirst() {
  order.value = 'new'
}

// A failed refresh can be retried without repeating a successful write.
export async function refreshFeed(message = '') {
  const refreshId = ++latestRefresh
  const workspace = document.querySelector('#workspace')
  const create = document.querySelector('#create')
  const reset = document.querySelector('#reset-button')
  clearTimeout(timer)
  notice.textContent = ''
  try {
    const [nextProfile, nextPosts] = await Promise.all([getProfile(), getPosts()])
    // A newer refresh owns both the feed and its error message.
    if (refreshId !== latestRefresh) return
    profile = nextProfile
    posts = nextPosts
    renderProfile(profile)
    renderPosts()
    status.hidden = true
    workspace.hidden = false
    create.disabled = reset.disabled = false
    notice.textContent = message
    timer = setTimeout(() => { notice.textContent = '' }, 4500)
  } catch (error) {
    if (refreshId !== latestRefresh) return
    const retry = document.createElement('button')
    retry.className = 'outline'
    retry.textContent = 'Try again'
    retry.onclick = () => {
      retry.disabled = true
      refreshFeed(message)
    }
    status.replaceChildren(message + ' Could not reload the feed. ' + error.message, retry)
    status.hidden = false
    workspace.hidden = true
    create.disabled = reset.disabled = true
  }
}

function renderProfile(profile) {
  document.querySelector('#avatar').src = profile.avatar
  document.querySelector('#name').textContent = profile.name
  document.querySelector('#email').textContent = profile.email
  document.querySelector('#bio').textContent = profile.bio
  const tags = profile.hobbies.map(hobby => {
    const tag = document.createElement('li')
    tag.textContent = hobby
    return tag
  })
  document.querySelector('#interests').replaceChildren(...tags)
}

export function renderPosts() {
  document.querySelector('#count').textContent = posts.length
  document.querySelector('.empty').hidden = posts.length > 0
  const oldestFirst = order.value === 'old'
  const ordered = oldestFirst ? [...posts].reverse() : posts

  const cards = ordered.map(post => {
    const card = template.content.firstElementChild.cloneNode(true)
    card.dataset.id = post.id
    card.querySelector('.avatar').src = profile.avatar
    card.querySelector('h2').textContent = profile.name
    const time = card.querySelector('time')
    time.dateTime = post.createdAt
    time.textContent = dateFormat.format(new Date(post.createdAt))
    if (post.updatedAt !== post.createdAt) time.textContent += ' · Edited'
    card.querySelector('p').textContent = post.content
    if (post.image) {
      const image = card.querySelector('.photo')
      image.src = post.image
      image.hidden = false
    }
    return card
  })
  list.replaceChildren(...cards)
}
