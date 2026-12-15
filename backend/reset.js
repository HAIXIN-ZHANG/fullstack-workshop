import { restoreSeed } from './store.js'

await restoreSeed(process.env.DB_FILE)
console.log('Restored the fictional workshop profile and posts.')
