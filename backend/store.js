import { readFile, rename, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'

const seed = new URL('../data/seed.json', import.meta.url)
const database = fileURLToPath(new URL('../data/db.json', import.meta.url))

// Replace in one step so readers never see half a JSON document.
async function save(path, data) {
  const temporary = path + '.' + randomUUID()
  await writeFile(temporary, JSON.stringify(data, null, 2) + '\n')
  await rename(temporary, path)
}

// The CLI can restore a broken file without opening it first.
export async function restoreSeed(path = database) {
  const data = JSON.parse(await readFile(seed, 'utf8'))
  await save(path, data)
  return data
}

export async function openStore(path = database) {
  async function read() {
    return JSON.parse(await readFile(path, 'utf8'))
  }

  try {
    await read()
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    await restoreSeed(path)
  }

  // Serialize all writes in this process, including the reset button.
  let pending = Promise.resolve()
  function enqueue(operation) {
    const result = pending.then(operation)
    pending = result.catch(() => {}) // Keep the queue usable after a rejected request.
    return result
  }

  function update(change) {
    return enqueue(async () => {
      const data = await read()
      const result = change(data)
      await save(path, data)
      return result
    })
  }

  return { read, update, reset: () => enqueue(() => restoreSeed(path)) }
}
