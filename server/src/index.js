import express from 'express'

const app = express()
const port = Number(process.env.PORT) || 5000

app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'queueless-api' })
})

app.listen(port, () => {
  console.log(`QueueLess API listening on http://localhost:${port}`)
})
