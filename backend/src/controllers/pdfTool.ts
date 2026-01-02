import { Hono } from 'hono';
import { serveStatic } from 'hono/bun';

export const resizeToA4 = async (c: any) => {
  const app = new Hono();

  try {
    const body = await c.req.parseBody();
    const pdfFile = body["file"];
    const fileName = pdfFile.name;
    const resizedFileName = fileName.split(".")[0] + "_a4_size.pdf";

    // writing pdf file to server
    await Bun.write(fileName, pdfFile);
    const output = Bun.spawnSync(["gs", "-sDEVICE=pdfwrite", "-sPAPERSIZE=a4 ", "-dFIXEDMEDIA", "-dFitPage", "-o", resizedFileName, fileName]);
    if (output.exitCode !== 0) return c.text("failed to upload  file huhu")

    // getting pdf file
    const processedFile = Bun.file(resizedFileName);
    console.log("this is resizedFileName: ", resizedFileName);
    return c.body(processedFile, 200, {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${resizedFileName}"`,
    })
  } catch (error) {
    console.error("error in resizeToA4 controller: ", error);
    return c.text("reszing failed");
  }
}
