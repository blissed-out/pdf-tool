import { Hono } from 'hono'

const app = new Hono()

app.get('/', (c) => {
  return c.text("Pdf Work Backend");
})

export default app
