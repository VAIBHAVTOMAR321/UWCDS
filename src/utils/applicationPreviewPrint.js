import applicationPreviewStyles from '../styles/application-preview.css?inline';

export async function printApplicationPreview(preview) {
  const sheet = preview?.querySelector('.application-preview-sheet');
  if (!sheet) {
    throw new Error('The application preview could not be found.');
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Allow pop-ups for this site to download the application preview.');
  }

  const printDocument = printWindow.document;
  printDocument.open();
  printDocument.write('<!doctype html><html><head></head><body></body></html>');
  printDocument.close();
  printDocument.documentElement.lang = document.documentElement.lang;

  const base = printDocument.createElement('base');
  base.href = document.baseURI;
  printDocument.head.appendChild(base);

  const previewStyle = printDocument.createElement('style');
  previewStyle.textContent = applicationPreviewStyles;
  printDocument.head.appendChild(previewStyle);

  const title = sheet.querySelector('.application-preview-identity h3')?.textContent?.trim();
  printDocument.title = title ? `Application Preview - ${title}` : 'Application Preview';

  const printableSheet = printDocument.importNode(sheet, true);
  printableSheet.querySelectorAll('.application-preview-group').forEach((group) => {
    const grid = group.querySelector('.application-preview-grid');
    if (!grid) return;

    const table = printDocument.createElement('table');
    table.className = 'application-preview-print-table';
    const tbody = printDocument.createElement('tbody');

    Array.from(grid.children).forEach((item) => {
      const label = item.querySelector('.application-preview-item-label');
      const value = item.querySelector('.application-preview-item-value');
      if (!label || !value) return;

      const row = printDocument.createElement('tr');
      const heading = printDocument.createElement('th');
      const cell = printDocument.createElement('td');
      heading.appendChild(label.cloneNode(true));
      cell.appendChild(value.cloneNode(true));
      row.append(heading, cell);
      tbody.appendChild(row);
    });

    if (tbody.children.length) {
      table.appendChild(tbody);
      grid.replaceWith(table);
    }
  });

  const printStyles = printDocument.createElement('style');
  printStyles.textContent = `
    @page { size: A4 portrait; margin: 9mm; }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      width: 100% !important;
      min-height: 0 !important;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
      background: #fff !important;
      color: #202c47 !important;
    }
    body {
      display: block !important;
      font-family: Arial, sans-serif;
      font-size: 9px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body > .application-preview-sheet {
      display: block !important;
      position: static !important;
      visibility: visible !important;
      width: 100% !important;
      max-width: none !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      box-shadow: none !important;
    }
    .application-preview-sheet *,
    .application-preview-sheet *::before,
    .application-preview-sheet *::after {
      visibility: visible !important;
    }
    .application-preview-hero {
      display: grid !important;
      grid-template-columns: 58px minmax(0, 1fr) !important;
      gap: 9px !important;
      padding-bottom: 7px !important;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .application-preview-photo {
      width: 58px !important;
      height: 68px !important;
    }
    .application-preview-identity h3 {
      margin: 0 0 3px !important;
      font-size: 15px !important;
    }
    .application-preview-identity p,
    .application-preview-identity .section-kicker {
      margin: 1px 0 !important;
      font-size: 9px !important;
    }
    .application-preview-identity .application-preview-number {
      margin-top: 3px !important;
      padding: 2px 5px !important;
      font-size: 8px !important;
    }
    .application-preview-group {
      display: block !important;
      margin-top: 8px !important;
      break-inside: auto;
      page-break-inside: auto;
    }
    .application-preview-group h3 {
      margin: 0 0 4px !important;
      padding-bottom: 3px !important;
      font-size: 10px !important;
      break-after: avoid;
      page-break-after: avoid;
    }
    .application-preview-print-table {
      width: 100%;
      margin: 0 0 5px;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 8.5px;
    }
    .application-preview-print-table tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .application-preview-print-table th,
    .application-preview-print-table td {
      padding: 3px 5px;
      border: 1px solid #cbd3df;
      vertical-align: top;
      line-height: 1.2;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .application-preview-print-table th {
      width: 32%;
      color: #263c76;
      background: #f1f4fa;
      text-align: left;
      font-weight: 700;
    }
    .application-preview-print-table td {
      width: 68%;
      color: #202c47;
    }
    .application-preview-print-table .application-preview-item-value {
      white-space: normal;
      font-size: 8.5px;
      line-height: 1.2;
    }
    .application-preview-print-table .application-preview-file img {
      max-width: 46px;
      max-height: 38px;
      object-fit: contain;
    }
  `;
  printDocument.head.appendChild(printStyles);
  printDocument.body.appendChild(printableSheet);

  const imageLoads = Array.from(printDocument.images).map((image) => (
    image.complete ? Promise.resolve() : new Promise((resolve) => {
      image.onload = resolve;
      image.onerror = resolve;
    })
  ));

  try {
    await Promise.all([
      ...imageLoads,
      printDocument.fonts?.ready || Promise.resolve(),
    ]);
    await new Promise((resolve) => printWindow.requestAnimationFrame(resolve));
  } catch (error) {
    printWindow.close();
    throw error;
  }

  printWindow.addEventListener('afterprint', () => printWindow.close(), { once: true });
  printWindow.focus();
  printWindow.print();
}
