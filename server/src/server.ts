import { mkdirSync } from 'node:fs'
import { createApp } from './app.ts'
import { openDatabase } from './db/database.ts'

const PORT = Number(process.env.PORT ?? 3000)
const DB_PATH = process.env.DB_PATH ?? 'data/focuslist.db'

mkdirSync('data', { recursive: true })
const app = createApp(openDatabase(DB_PATH))

app.listen(PORT, () => {
  console.log(`FocusList API escuchando en http://localhost:${PORT}`)
})
