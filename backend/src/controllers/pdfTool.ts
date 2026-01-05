import { PDFDocument, degrees } from 'pdf-lib';
import * as fs from 'fs';
import * as path from 'path';

export const resizeToEqualPages = async (c: any) => {
  try {
    const body = await c.req.parseBody();
    const pdfFile = body["file"];
    if (!pdfFile) return c.text("No PDF uploaded", 400);

    const fileName = pdfFile.name.replace(/\s+/g, "_");
    const directoryName = fileName.split(".")[0].replace(/\s+/g, "_");
    const resizedFileName = `${fileName.split(".")[0]}_equal_width.pdf`;

    if (!fs.existsSync(directoryName)) fs.mkdirSync(directoryName);
    await Bun.write(fileName, pdfFile);

    const pdfBytes = fs.readFileSync(fileName);
    const oldPdf = await PDFDocument.load(pdfBytes);

    // Step 1: Find max width (considering rotation)
    let maxWidth = 0;
    const oldPages = oldPdf.getPages();
    const pageInfo = [];

    oldPages.forEach((page, idx) => {
      const rotation = page.getRotation().angle;
      const { width, height } = page.getSize();

      // Get actual visual dimensions (considering rotation)
      let actualWidth = width;
      let actualHeight = height;

      if (rotation === 90 || rotation === 270) {
        actualWidth = height;
        actualHeight = width;
      }

      pageInfo.push({
        index: idx,
        originalWidth: width,
        originalHeight: height,
        actualWidth: actualWidth,
        actualHeight: actualHeight,
        rotation: rotation
      });

      if (actualWidth > maxWidth) maxWidth = actualWidth;

      console.log(`Page ${idx + 1}: actual ${actualWidth}x${actualHeight}, rotation=${rotation}°`);
    });

    console.log("=".repeat(60));
    console.log(`Max width: ${maxWidth}`);
    console.log("=".repeat(60));

    // Step 2: Create new PDF with uniform width
    const newPdf = await PDFDocument.create();

    for (let i = 0; i < pageInfo.length; i++) {
      const info = pageInfo[i];

      // Embed the page
      const [embeddedPage] = await newPdf.embedPdf(oldPdf, [i]);

      // Calculate scale to make width equal to maxWidth
      const scale = maxWidth / info.actualWidth;

      // Calculate new height after scaling
      const scaledHeight = info.actualHeight * scale;

      // Create new page with uniform width and scaled height
      const newPage = newPdf.addPage([maxWidth, scaledHeight]);

      // Draw dimensions for the embedded page (apply scale to original dimensions)
      const drawWidth = info.originalWidth * scale;
      const drawHeight = info.originalHeight * scale;

      if (info.rotation === 0) {
        newPage.drawPage(embeddedPage, {
          x: 0,
          y: 0,
          width: drawWidth,
          height: drawHeight
        });
      } else if (info.rotation === 90) {
        newPage.drawPage(embeddedPage, {
          x: 0,
          y: scaledHeight,
          width: drawWidth,
          height: drawHeight,
          rotate: degrees(-90)
        });
      } else if (info.rotation === 180) {
        newPage.drawPage(embeddedPage, {
          x: maxWidth,
          y: scaledHeight,
          width: drawWidth,
          height: drawHeight,
          rotate: degrees(-180)
        });
      } else if (info.rotation === 270) {
        newPage.drawPage(embeddedPage, {
          x: maxWidth,
          y: 0,
          width: drawWidth,
          height: drawHeight,
          rotate: degrees(-270)
        });
      }

      console.log(`✓ Page ${i + 1}: width=${maxWidth}, height=${scaledHeight.toFixed(1)}, scale=${scale.toFixed(3)}x`);
    }

    // Step 3: Save the new PDF
    const newPdfBytes = await newPdf.save();
    const outputPath = path.join(directoryName, resizedFileName);
    fs.writeFileSync(outputPath, newPdfBytes);

    // Clean up
    try {
      fs.unlinkSync(fileName);
    } catch (e) {
      console.warn("Could not delete temp file:", e);
    }

    return c.body(Bun.file(outputPath), 200, {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${resizedFileName}"`,
    });
  } catch (error) {
    console.error("Error in resizeToEqualPages:", error);
    return c.text("Resizing failed", 500);
  }
};
