import { test } from 'node:test'
import assert from 'node:assert/strict'
import { startApi } from './setup.js'
import { readFile, writeFile } from 'node:fs/promises'
import { openStore, restoreSeed } from '../backend/store.js'

async function setup(t) {
  const { url, file } = await startApi(t)
  async function request(method, path, status, body, headers = {}) {
    const response = await fetch(url + '/api' + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body)
    })
    assert.equal(response.status, status, method + ' ' + path)
    if (status !== 204) return response.json()
  }
  return { request, file }
}

test('create, edit and delete persist across reads, including a reopened store', async t => {
  const { request, file } = await setup(t)
  const initial = await request('GET', '/posts', 200)
  const post = await request('POST', '/posts', 201, { content: ' One ' })
  assert.equal(post.content, 'One')
  const path = '/posts/' + post.id
  assert.deepEqual(await request('GET', path, 200), post)
  await request('PATCH', path, 200, { content: 'Two' })
  const saved = (await (await openStore(file)).read()).posts[0]
  assert.equal(saved.content, 'Two')
  assert.equal(saved.createdAt, post.createdAt)
  assert.equal(saved.id, post.id)
  await request('DELETE', path, 204)
  for (const method of ['GET', 'PATCH', 'DELETE']) {
    const error = await request(method, path, 404, method === 'PATCH' ? { content: 'Three' } : undefined)
    assert.equal(error.error.code, 'NOT_FOUND')
  }
  assert.deepEqual(await request('GET', '/posts', 200), initial)
})

test('reject invalid fields, images, missing IDs and oversized bodies without data loss', async t => {
  const { request } = await setup(t)
  const posts = await request('GET', '/posts', 200)
  for (const body of [{}, { content: ' ' }, { content: 1 }, { content: 'a'.repeat(1001) },
    { content: 'foo', id: 'foo' }, { content: 'foo', image: 'https://example.com' }]) {
    const { error } = await request('POST', '/posts', 400, body)
    assert.equal(error.code, 'VALIDATION_ERROR')
  }
  await request('POST', '/posts', 413, { content: 'a'.repeat(1600000) })
  await request('PATCH', '/posts', 404, { content: 'b' })
  await request('DELETE', '/posts', 404)
  await request('PATCH', '/posts/' + posts[0].id, 400, { authorId: 'other' })
  await request('PATCH', '/profile', 400, { email: 'bad' })
  assert.deepEqual(await request('GET', '/posts', 200), posts)
})

test('profile patch, unchanged image on edit, explicit removal and reset', async t => {
  const { request } = await setup(t)
  const profile = await request('GET', '/profile', 200)
  const posts = await request('GET', '/posts', 200)
  await request('PATCH', '/profile', 200, { name: 'Ava' })
  assert.deepEqual(await request('GET', '/profile', 200), { ...profile, name: 'Ava' })
  const path = '/posts/' + posts[0].id
  const changed = await request('PATCH', path, 200, { content: 'New caption' })
  assert.equal(changed.image, posts[0].image)
  await request('PATCH', path, 200, { image: null })
  assert.equal((await request('GET', path, 200)).image, null)
  await request('POST', '/reset', 200, { confirm: true })
  assert.deepEqual(await request('GET', '/profile', 200), profile)
  assert.deepEqual(await request('GET', '/posts', 200), posts)
})

test('reset requires only a boolean confirmation in an application/json request', async t => {
  const { request, file } = await setup(t)
  await request('POST', '/posts', 201, { content: 'Keep this post' })
  const before = await readFile(file, 'utf8')
  for (const body of [
    undefined, null, [], {}, { content: 'Wrong endpoint' },
    { confirm: false }, { confirm: 'true' }, { confirm: 1 }, { confirm: true, extra: 1 }
  ]) {
    await request('POST', '/reset', 400, body)
    assert.equal(await readFile(file, 'utf8'), before)
  }
  await request('POST', '/reset', 400, { confirm: true }, { 'Content-Type': 'text/plain' })
  assert.equal(await readFile(file, 'utf8'), before)
})

test('concurrent writes keep every post', async t => {
  const { request } = await setup(t)
  const initial = await request('GET', '/posts', 200)
  const created = await Promise.all(Array.from({ length: 10 }, (_, i) =>
    request('POST', '/posts', 201, { content: String(i) })))
  const saved = await request('GET', '/posts', 200)
  assert.equal(saved.length, initial.length + created.length)
  assert.ok(created.every(post => saved.some(item => item.id === post.id)))
})

test('simultaneous retries of one draft create exactly one post', async t => {
  const { request } = await setup(t)
  const headers = { 'Idempotency-Key': 'workshop-draft' }
  const before = await request('GET', '/posts', 200)
  const publish = () => request('POST', '/posts', 201, { content: 'One draft' }, headers)
  const [first, retry] = await Promise.all([publish(), publish()])
  assert.deepEqual(retry, first)
  const posts = await request('GET', '/posts', 200)
  assert.equal(posts.length, before.length + 1)
  await request('POST', '/posts', 409, { content: 'Changed draft' }, headers)
  const other = await request('POST', '/posts', 201, { content: 'One draft' }, { 'Idempotency-Key': 'another' })
  assert.notEqual(first.id, other.id)
  await request('DELETE', '/posts/' + first.id, 204)
  await request('POST', '/posts', 409, { content: 'One draft' }, headers)
})

test('explicit recovery can restore an unreadable database without losing it on startup', async t => {
  const { file } = await setup(t)
  const damaged = '{"posts":'
  await writeFile(file, damaged)
  await assert.rejects(openStore(file), SyntaxError)
  assert.equal(await readFile(file, 'utf8'), damaged)
  await restoreSeed(file)
  const expected = JSON.parse(await readFile('data/seed.json', 'utf8'))
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), expected)
})
