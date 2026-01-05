import { Hono } from 'hono';
import { serveStatic } from 'hono/bun';

export const resizeToA4 = async (c: any) => {
  const app = new Hono();

  try {
    const body = await c.req.parseBody();
    const pdfFile = body["file"];
    const fileName = (pdfFile.name).replace(" ", "_");
    const directoryName = ((fileName?.split(".")[0])?.split(".")[0]).replace(" ", "_");
    const resizedFileName = (fileName.split(".")[0]).replace(" ", "_") + "_a4_size.pdf";
    console.log("this is folder name: ", directoryName);

    // writing pdf file to server
    await Bun.write(fileName, pdfFile);

    // creating directory to store images 
    Bun.spawnSync(["mkdir", directoryName]);

    // convert pdf to images
    // gs -dSAFER -sDEVICE=jpeg -r300 -dJPEGQ=100 -o page-%03d.jpg input.pdf
    // 1️⃣ Convert PDF pages to lossless PNGs
    const gs = Bun.spawnSync([
      "gs",
      "-dSAFER",
      "-sDEVICE=png16m",        // Lossless 24-bit PNG
      "-r200",                  // Adjust DPI (200 is usually enough)
      "-o", `${directoryName}/page-%03d.png`,
      fileName
    ]);

    // 2️⃣ Collect PNG files
    const files: string[] = [];
    for await (const f of new Bun.Glob("page-*.png").scan(directoryName)) {
      files.push(`${directoryName}/${f}`);
    }

    files.sort();

    // 3️⃣ Convert PNGs to PDF with img2pdf
    const img2pdf = Bun.spawnSync([
      "img2pdf",
      "--pagesize", "A4",
      ...files,
      "-o", `${directoryName}/${resizedFileName}`,
    ]);
    console.log("img2pdf: ", img2pdf);

    // getting pdf file and sending back to client
    const processedFile = Bun.file(`${directoryName}/${resizedFileName}`);
    console.log("this is resizedFileName: ", resizedFileName);
    return c.body(processedFile, 200, {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${resizedFileName}"`,
    })
  } catch (error) {
    console.error("error in resizeToA4 controller: ", error);
    return c.text("resizing failed");
  }
}
