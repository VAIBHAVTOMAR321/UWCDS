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
  printDocument.documentElement.lang = document.documentElement.lang;

  const base = printDocument.createElement('base');
  base.href = document.baseURI;
  printDocument.head.appendChild(base);

  const stylesheetLoads = [];
  Array.from(document.querySelectorAll('link[rel="stylesheet"], style')).forEach((source) => {
    if (source.tagName === 'STYLE') {
      const style = printDocument.createElement('style');
      style.textContent = source.textContent;
      printDocument.head.appendChild(style);
      return;
    }

    const stylesheetUrl = new URL(source.href, document.baseURI);
    if (stylesheetUrl.origin !== window.location.origin) return;

    const link = printDocument.createElement('link');
    link.rel = 'stylesheet';
    link.media = 'all';
    link.href = stylesheetUrl.href;
    stylesheetLoads.push(new Promise((resolve, reject) => {
      link.onload = resolve;
      link.onerror = () => reject(new Error('Could not load the application preview styles.'));
    }));
    printDocument.head.appendChild(link);
  });

  const title = sheet.querySelector('.application-preview-identity h3')?.textContent?.trim();
  printDocument.title = title ? `Application Preview - ${title}` : 'Application Preview';

  const printStyles = printDocument.createElement('style');
  printStyles.textContent = `
    @page { size: auto; margin: 12mm; }
    html, body {
      width: auto !important;
      min-height: 0 !important;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
      background: #fff !important;
    }
    body { display: block !important; }
    .application-preview-sheet {
      box-sizing: border-box;
      width: 100% !important;
      max-width: none !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      border-radius: 0 !important;
      box-shadow: none !important;
    }
    .application-preview-hero,
    .application-preview-item {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .application-preview-group h3 {
      break-after: avoid;
      page-break-after: avoid;
    }
  `;
  printDocument.head.appendChild(printStyles);
  printDocument.body.appendChild(printDocument.importNode(sheet, true));

  const imageLoads = Array.from(printDocument.images).map((image) => (
    image.complete ? Promise.resolve() : new Promise((resolve) => {
      image.onload = resolve;
      image.onerror = resolve;
    })
  ));

  try {
    await Promise.all([
      ...stylesheetLoads,
      ...imageLoads,
      printDocument.fonts?.ready || Promise.resolve(),
    ]);
  } catch (error) {
    printWindow.close();
    throw error;
  }

  printWindow.addEventListener('afterprint', () => printWindow.close(), { once: true });
  printWindow.focus();
  printWindow.print();
}
