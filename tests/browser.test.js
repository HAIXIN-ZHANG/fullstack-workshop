import { test, describe, before, after, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { startApi } from './setup.js'

const pixel = {
  name: 'sample.png', mimeType: 'image/png',
  buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS1kAAAAASUVORK5CYII=', 'base64')
}

let api, vite, browser, url
before(async t => {
  api = await startApi(t)
  vite = await createServer({
    root: 'frontend', cacheDir: '../node_modules/.vite-tests',
    server: { port: 0, strictPort: false, proxy: { '/api': api.url } }
  })
  await vite.listen()
  url = vite.resolvedUrls.local[0]
  const channel = existsSync(chromium.executablePath()) ? 'chromium' : 'chrome'
  browser = await chromium.launch({ channel })
})

after(async () => {
  await browser?.close()
  await vite?.close()
})

for (const [width, height] of [[1280, 900], [390, 844]]) {
  describe('Feed at ' + width + 'px', () => {
    let context, page, dialog, cards, first, text, failures
    const button = name => page.getByRole('button', { name, exact: true })
    const submit = async name => {
      await dialog.getByRole('button', { name, exact: true }).click()
      await dialog.waitFor({ state: 'hidden' })
    }

    async function openTab() {
      const tab = await context.newPage()
      tab.on('pageerror', error => failures.push(error.message))
      await tab.goto(url)
      await tab.locator('article').first().waitFor()
      return tab
    }

    beforeEach(async () => {
      const reset = await fetch(api.url + '/api/reset', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: true })
      })
      assert.equal(reset.status, 200)
      failures = []
      context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 500, isMobile: width < 500 })
      context.setDefaultTimeout(5000)
      page = await openTab()
      dialog = page.getByRole('dialog')
      cards = page.getByRole('article')
      first = cards.first()
      text = page.getByLabel('Post text')
    })

    afterEach(async () => {
      await context.close()
      assert.deepEqual(failures, [])
    })

    test('loads images, fits the viewport and switches order', async () => {
      assert.equal(await cards.count(), 3)
      assert.equal(await page.locator('article .photo:visible').count(), 1)
      await page.locator('img:visible').evaluateAll(items => Promise.all(items.map(i => i.decode())))
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      const original = await first.locator('p').textContent()
      await page.getByLabel('Sort posts').selectOption('old')
      assert.notEqual(await first.locator('p').textContent(), original)
      await page.getByLabel('Sort posts').selectOption('new')
      assert.equal(await first.locator('p').textContent(), original)
    })

    test('cancelling an edit then publishing creates a separate, plain text post', async () => {
      const original = await first.locator('p').textContent()
      await button('Edit post').first().click()
      await dialog.getByText('Edit post', { exact: true }).waitFor()
      assert.equal(await text.inputValue(), original)
      await submit('Cancel')
      await button('New post').click()
      assert.equal(await text.inputValue(), '')
      assert.equal(await dialog.locator('.preview').isVisible(), false)
      const content = 'A <b>literal</b> note'
      await text.fill(content)
      await submit('Publish post')
      assert.equal(await cards.count(), 4)
      assert.equal(await first.locator('p').textContent(), content)
      assert.equal(await cards.nth(1).locator('p').textContent(), original)
    })

    test('a cancelled slow edit cannot replace the next draft', async () => {
      const gate = Promise.withResolvers()
      await page.route('**/api/posts/*', async route => {
        await gate.promise
        await route.continue()
      })
      await button('Edit post').first().click()
      await submit('Cancel')
      await button('New post').click()
      await text.fill('Keep this text')
      const loaded = page.waitForResponse(r => r.url().includes('/api/posts/'))
      gate.resolve()
      await loaded
      await submit('Publish post')
      assert.equal(await cards.count(), 4)
      assert.equal(await first.locator('p').textContent(), 'Keep this text')
    })

    test('rejects blank content through the API and leaves the form open', async () => {
      await button('New post').click()
      await text.fill('   ')
      const invalid = page.waitForResponse(r => r.url().endsWith('/api/posts') && r.status() === 400)
      await button('Publish post').click()
      await invalid
      await page.getByText('Write something before posting.').waitFor()
      assert.equal(await dialog.isVisible(), true)
      assert.equal(await cards.count(), 3)
    })

    test('uploads, retains and removes a post image', async () => {
      await button('New post').click()
      await text.fill('A small photo')
      const upload = dialog.locator('input[type=file]')
      await upload.setInputFiles({ name: 'file.txt', mimeType: 'text/plain', buffer: Buffer.from('wrong') })
      await page.getByText(/Choose a PNG/).waitFor()
      await upload.setInputFiles(pixel)
      await dialog.locator('.preview').waitFor()
      await submit('Publish post')
      await button('Edit post').first().click()
      await text.fill('A revised caption')
      await submit('Save changes')
      await page.reload()
      await first.getByText('A revised caption').waitFor()
      await first.locator('.photo').evaluate(i => i.decode())
      assert.equal(await first.locator('.photo').evaluate(i => i.naturalWidth), 1)
      await button('Edit post').first().click()
      await button('Remove image').click()
      await submit('Save changes')
      assert.equal(await first.locator('.photo').isVisible(), false)
    })

    test('edits the author and avatar after a validation failure', async () => {
      await button('Edit profile').click()
      await dialog.getByLabel('Email').fill('missing-at-sign')
      await button('Save changes').click()
      await page.getByText('Enter a valid email address.').waitFor()
      await dialog.getByLabel('Email').fill('robin@example.com')
      await dialog.getByLabel('Name').fill('Robin Park')
      await dialog.locator('input[type=file]').setInputFiles(pixel)
      await submit('Save changes')
      assert.equal(await page.getByText('Robin Park', { exact: true }).count(), 4)
      await first.locator('.avatar').evaluate(i => i.decode())
      assert.equal(await first.locator('.avatar').evaluate(i => i.naturalWidth), 1)
    })

    test('a name-only PATCH preserves a bio saved in another tab', async () => {
      const other = await openTab()
      await button('Edit profile').click()
      await other.getByRole('button', { name: 'Edit profile' }).click()
      await other.getByLabel('Bio').fill('New biography')
      await other.getByRole('button', { name: 'Save changes' }).click()
      await other.getByRole('dialog').waitFor({ state: 'hidden' })
      await dialog.getByLabel('Name').fill('  Robin  ')
      const patch = page.waitForRequest(r => r.method() === 'PATCH')
      await submit('Save changes')
      assert.deepEqual((await patch).postDataJSON(), { name: 'Robin' })
      assert.equal(await page.locator('#bio').textContent(), 'New biography')
      assert.equal(await page.locator('#name').textContent(), 'Robin')
    })

    test('cancelling A then deleting B only sends one DELETE', async () => {
      const original = await first.locator('p').textContent()
      const deletes = []
      page.on('request', req => { if (req.method() === 'DELETE') deletes.push(req.url()) })
      await button('Delete post').first().click()
      await submit('Cancel')
      await button('Delete post').nth(1).click()
      await submit('Delete post')
      assert.equal(deletes.length, 1)
      assert.equal(await cards.count(), 2)
      assert.equal(await first.locator('p').textContent(), original)
    })

    test('a missing post returns 404 and the stale card disappears', async () => {
      await button('Edit post').first().click()
      await text.fill('Concurrent edit')
      const other = await openTab()
      await other.getByRole('button', { name: 'Delete post' }).first().click()
      await other.getByRole('dialog').getByText('Delete post', { exact: true }).click()
      await other.getByRole('dialog').waitFor({ state: 'hidden' })
      const missing = page.waitForResponse(r => r.request().method() === 'PATCH' && r.status() === 404)
      await submit('Save changes')
      await missing
      await page.getByText('This post no longer exists.').waitFor()
      assert.equal(await cards.count(), 2)
    })

    for (const outcome of ['success', 'failure']) {
      test('a late refresh ' + outcome + ' after an edit 404 cannot replace a newer post', { timeout: 15000 }, async () => {
        // Delete behind this tab's back. Editing the stale card starts a refresh.
        const id = await first.getAttribute('data-id')
        const deleted = await page.request.delete(api.url + '/api/posts/' + id)
        assert.equal(deleted.status(), 204)
        const paused = Promise.withResolvers()
        await page.route('**/api/posts', route => paused.resolve(route), { times: 1 })
        const missing = page.waitForResponse(r => r.url().endsWith('/api/posts/' + id))
        await button('Edit post').first().click()
        assert.equal((await missing).status(), 404)
        await dialog.waitFor({ state: 'hidden' })
        const route = await paused.promise
        const snapshot = await route.fetch()
        assert.equal((await snapshot.json()).length, 2)

        await button('New post').click()
        await text.fill('Published during refresh')
        await submit('Publish post')
        await first.getByText('Published during refresh').waitFor()

        // Only now deliver the older snapshot or an error from the older read.
        const late = page.waitForResponse(r => r.url().endsWith('/api/posts'))
        if (outcome === 'success') await route.fulfill({ response: snapshot })
        else await route.fulfill({ status: 500, json: { error: { message: 'Old read failed' } } })
        await (await late).finished()
        assert.equal(await page.locator('#workspace').isVisible(), true)
        assert.equal(await first.locator('p').textContent(), 'Published during refresh')
        assert.equal(await page.locator('#notice').textContent(), 'Post published.')
        await page.getByLabel('Sort posts').selectOption('old')
        assert.equal(await cards.last().locator('p').textContent(), 'Published during refresh')
      })
    }

    test('a request interrupted before sending preserves the draft', async () => {
      await button('New post').click()
      await text.fill('Save this draft')
      await page.route('**/api/posts', route => route.abort(), { times: 1 })
      await button('Publish post').click()
      await page.getByText(/Cannot reach the server/).waitFor()
      assert.equal(await text.inputValue(), 'Save this draft')
      await submit('Publish post')
      assert.equal(await first.locator('p').textContent(), 'Save this draft')
    })

    test('retry after a lost 201 response publishes only once', async () => {
      await button('New post').click()
      await text.fill('My one post')
      await page.route('**/api/posts', async route => {
        const saved = await route.fetch()
        assert.equal(saved.status(), 201)
        await route.abort()
      }, { times: 1 })
      await button('Publish post').click()
      await page.getByText(/Publication unconfirmed/).waitFor()
      await submit('Publish post')
      await page.reload()
      await first.getByText('My one post').waitFor()
      assert.equal(await cards.count(), 4)
    })

    test('retry after a failed refresh only repeats GET', async () => {
      const methods = []
      page.on('request', request => {
        if (request.url().endsWith('/api/posts')) methods.push(request.method())
      })
      await page.route('**/api/posts', route => {
        if (route.request().method() === 'GET') return route.abort()
        return route.continue()
      }, { times: 2 })
      await button('New post').click()
      await text.fill('Already saved')
      await submit('Publish post')
      await page.getByText(/Post published. Could not reload/).waitFor()
      await button('Try again').click()
      await first.getByText('Already saved').waitFor()
      assert.deepEqual(methods, ['POST', 'GET', 'GET'])
      assert.equal(await cards.count(), 4)
    })

    test('shows the empty state, then restores seed posts and profile', async () => {
      const original = await first.locator('p').textContent()
      await button('Edit profile').click()
      await dialog.getByLabel('Name').fill('Avery')
      await submit('Save changes')
      for (let n = 0; n < 3; n++) {
        await button('Delete post').first().click()
        await submit('Delete post')
      }
      await page.getByText('No posts yet').waitFor()
      await button('Create your first post').click()
      await page.keyboard.press('Escape')
      await button('Reset demo data').click()
      await submit('Reset data')
      await page.reload()
      await first.waitFor()
      assert.equal(await page.locator('#name').textContent(), 'Maya Chen')
      assert.equal(await first.locator('p').textContent(), original)
    })
  })
}
