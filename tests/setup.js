import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { openStore } from '../backend/store.js'
import { createApp } from '../backend/app.js'

export async function startApi(t) {
  const directory = await mkdtemp(join(tmpdir(), 'workshop-'))
  const file = join(directory, 'db.json')
  const server = createApp(await openStore(file)).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(async () => {
    await new Promise(resolve => server.close(resolve))
    await rm(directory, { recursive: true })
  })
  return { url: 'http://127.0.0.1:' + server.address().port, file }
}
