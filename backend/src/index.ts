import { Hono } from 'hono';
import { resizeToEqualPages } from './controllers/pdfTool';

const app = new Hono()

app.get('/', (c) => {
  return c.text("Pdf Work Backend");
});
app.post("/resize-to-a4", resizeToEqualPages);


export default app
