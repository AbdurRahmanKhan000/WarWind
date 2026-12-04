const WarWindPdf = (() => {
  const encoder = new TextEncoder();

  function byteLength(str) {
    return encoder.encode(str).length;
  }

  function wrapText(text, maxLength) {
    const lines = [];
    let line = "";
    String(text || "").split(/\s+/).forEach((word) => {
      if ((`${line} ${word}`).trim().length > maxLength) {
        if (line) {
          lines.push(line);
        }
        line = word;
      } else {
        line = `${line} ${word}`.trim();
      }
    });
    if (line) {
      lines.push(line);
    }
    return lines;
  }

  function escapePdfText(text) {
    return String(text || "")
      .replace(/[^\x20-\x7E]/g, " ")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  function pdfColor(hex) {
    const value = hex.replace("#", "");
    const r = parseInt(value.slice(0, 2), 16) / 255;
    const g = parseInt(value.slice(2, 4), 16) / 255;
    const b = parseInt(value.slice(4, 6), 16) / 255;
    return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)}`;
  }

  function pdfRect(x, y, width, height, color) {
    return `${pdfColor(color)} rg ${x} ${y} ${width} ${height} re f`;
  }

  function pdfText(text, x, y, size, font = "F1", color = "#f4fbff") {
    return `${pdfColor(color)} rg BT /${font} ${size} Tf ${x} ${y} Td (${escapePdfText(text)}) Tj ET`;
  }

  function guidancePdfPage(pageSections, pageIndex, pageCount) {
    const commands = [
      pdfRect(0, 0, 612, 792, "#061626"),
      pdfRect(0, 724, 612, 68, "#0b7fd3"),
      pdfRect(0, 714, 612, 10, "#53e2ff"),
      pdfText("WarWind Guidance", 42, 754, 24, "F2", "#ffffff"),
      pdfText("Strategic intelligence usage, map modes, threat triage, and MongoDB inspection", 42, 735, 9, "F1", "#e6f7ff")
    ];
    let y = 678;
    pageSections.forEach((section, localIndex) => {
      const globalIndex = pageIndex * 4 + localIndex + 1;
      commands.push(pdfRect(42, y - 82, 528, 88, "#0d2a43"));
      commands.push(pdfRect(42, y - 82, 5, 88, localIndex % 2 === 0 ? "#53e2ff" : "#a855f7"));
      commands.push(pdfText(`${globalIndex}. ${section[0]}`, 60, y - 22, 13, "F2", "#ffffff"));
      wrapText(section[1], 86).slice(0, 4).forEach((line, lineIndex) => {
        commands.push(pdfText(line, 60, y - 42 - lineIndex * 13, 9, "F1", "#cfe5f4"));
      });
      y -= 112;
    });
    commands.push(pdfRect(42, 58, 528, 1, "#234d68"));
    commands.push(pdfText("WarWind local project - Operational Reference Copy", 42, 38, 8, "F1", "#8fa7bd"));
    commands.push(pdfText(`Page ${pageIndex + 1} of ${pageCount}`, 516, 38, 8, "F1", "#8fa7bd"));
    return commands.join("\n");
  }

  function buildGuidancePdf(sections) {
    const pageSections = [];
    for (let index = 0; index < sections.length; index += 4) {
      pageSections.push(sections.slice(index, index + 4));
    }

    const objects = [];
    const fontObjectId = 3 + pageSections.length * 2;
    const boldFontObjectId = fontObjectId + 1;
    const pageObjectIds = pageSections.map((_, index) => 3 + index * 2);
    objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    objects[2] = `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageSections.length} >>`;

    pageSections.forEach((group, index) => {
      const pageObjectId = 3 + index * 2;
      const contentObjectId = pageObjectId + 1;
      const body = guidancePdfPage(group, index, pageSections.length);
      objects[pageObjectId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontObjectId} 0 R /F2 ${boldFontObjectId} 0 R >> >> /Contents ${contentObjectId} 0 R >>`;
      objects[contentObjectId] = `<< /Length ${byteLength(body)} >>\nstream\n${body}\nendstream`;
    });
    objects[fontObjectId] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
    objects[boldFontObjectId] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    for (let index = 1; index < objects.length; index += 1) {
      if (!objects[index]) {
        continue;
      }
      offsets[index] = byteLength(pdf);
      pdf += `${index} 0 obj\n${objects[index]}\nendobj\n`;
    }
    const startXref = byteLength(pdf);
    pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
    for (let index = 1; index < objects.length; index += 1) {
      pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF`;
    return pdf;
  }

  function downloadGuidancePdf(sections) {
    const blob = new Blob([buildGuidancePdf(sections)], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "WarWind-Guidance.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    WarWindUtils.toast("Guidance PDF downloaded");
  }

  return { downloadGuidancePdf };
})();
