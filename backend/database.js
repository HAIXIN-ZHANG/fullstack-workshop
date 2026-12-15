import { randomUUID } from 'node:crypto'
import { RequestError } from './errors.js'

function findPost(posts, id) {
  const post = posts.find(item => item.id === id)
  if (!post) throw new RequestError(404, 'This post no longer exists.')
  return post
}

// A lost response can lead to two POSTs. Look up the draft inside the same
// serialized operation that inserts the post, even across server restarts.
function previousSubmission(data, key, content, image) {
  const receipt = data.submissions?.find(item => item.key === key)
  if (!receipt) return
  const post = data.posts.find(item => item.id === receipt.postId)
  if (!post || post.content !== content || post.image !== image) {
    throw new RequestError(409, 'This draft was already published. Close the form and check your feed.')
  }
  return post
}

export function createDatabase(store) {
  async function getPosts() {
    const data = await store.read()
    return data.posts
  }

  async function getPost(id) {
    return findPost(await getPosts(), id)
  }

  function createPost({ content, image = null }, key) {
    return store.update(data => {
      const previous = previousSubmission(data, key, content, image)
      if (previous) return previous

      const now = new Date().toISOString()
      const post = {
        id: randomUUID(), authorId: data.profile.id, content, image,
        createdAt: now, updatedAt: now
      }
      data.posts.unshift(post)
      if (key) {
        data.submissions ??= []
        data.submissions.push({ key, postId: post.id })
      }
      return post
    })
  }

  function updatePost(id, fields) {
    return store.update(({ posts }) => {
      const post = findPost(posts, id)
      return Object.assign(post, fields, { updatedAt: new Date().toISOString() })
    })
  }

  function deletePost(id) {
    return store.update(({ posts }) => {
      const post = findPost(posts, id)
      posts.splice(posts.indexOf(post), 1)
    })
  }

  async function getProfile() {
    const data = await store.read()
    return data.profile
  }

  function updateProfile(fields) {
    return store.update(({ profile }) => Object.assign(profile, fields))
  }

  return { getPosts, getPost, createPost, updatePost, deletePost, getProfile, updateProfile }
}
