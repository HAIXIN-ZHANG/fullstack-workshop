import { createApp } from './app.js'
import { openStore } from './store.js'

const app = createApp(await openStore(process.env.DB_FILE))
const port = Number(process.env.PORT || 3000)
app.listen(port, '127.0.0.1', error => {
  if (error) throw error
  console.log('Express listening on http://127.0.0.1:' + port)
})
