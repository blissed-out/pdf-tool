import { Hono } from 'hono';
import { resizeToA4 } from './controllers/pdfTool';

const app = new Hono()

app.get('/', (c) => {
  return c.text("Pdf Work Backend");
});
app.post("/resize-to-a4", resizeToA4);


export default app
