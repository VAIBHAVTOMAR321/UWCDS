import React, { useMemo, useState } from 'react';
import ExcelJS from 'exceljs';
import { Button, Modal } from 'react-bootstrap';
import { toKruti } from '@kovapdf/krutidev-unicode';
import './SecretaryExcelExport.css';

const COLUMN_COUNT = 23;
const REPORT_FONT = 'Kruti Dev 010';
const LATIN_FONT = 'Arial';
const ROTATED_HEADER_COLUMNS = new Set([6, 9, 10, 14, 15, 16, 17, 18, 19, 20, 21, 23]);
const WORKBOOK_TITLE = 'जनपद स्तरीय समिति द्वारा संस्तुत मुख्यमंत्री एकल महिला स्वरोजगार योजना, देहरादून के लाभार्थियों की सूची का विवरण';
const XLSX_MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const GROUP_HEADERS = [
  { title: 'क्रम संख्या', from: 1, to: 1 },
  { title: 'महिला का नाम', from: 2, to: 2 },
  { title: 'पति / पिता का नाम', from: 3, to: 3 },
  { title: 'स्थायी निवास', from: 4, to: 6 },
  { title: 'आधार कार्ड संख्या', from: 7, to: 7 },
  { title: 'जन्म तिथि', from: 8, to: 8 },
  { title: 'आयु (वर्तमान दिनांक के अनुसार)', from: 9, to: 9 },
  { title: 'महिला की श्रेणी', from: 10, to: 10 },
  { title: 'पारिवारिक आय', from: 11, to: 13 },
  { title: 'नोटराइज्ड स्वघोषणा प्रमाण पत्र संलग्न (हाँ / नहीं)', from: 14, to: 14 },
  { title: 'चयनित व्यवसाय', from: 15, to: 15 },
  { title: 'अन्य विभाग से धनराशि प्राप्त है या नहीं', from: 16, to: 16 },
  { title: 'व्यवसाय से संबंधित प्रशिक्षण / अनुभव', from: 17, to: 17 },
  { title: 'कुल प्रस्तावित लागत (रु. लाख में)', from: 18, to: 18 },
  { title: 'मांगी गई सहयोग राशि की किस्त (75%)', from: 19, to: 19 },
  { title: 'लाभार्थी का अंशदान (बैंक पासबुक जमा राशि)', from: 20, to: 20 },
  { title: 'स्वीकृत प्रथम किस्त (75%)', from: 21, to: 21 },
  { title: 'मोबाइल नंबर', from: 22, to: 22 },
  { title: 'अभ्युक्ति', from: 23, to: 23 },
];

const SUB_HEADERS = [
  'क्र.सं.',
  'महिला का नाम',
  'पति / पिता का नाम',
  'पता',
  'परियोजना',
  'मूल निवास / स्थायी निवास प्रमाण पत्र (हाँ / नहीं)',
  'आधार कार्ड संख्या',
  'जन्म तिथि',
  'आयु',
  'महिला की श्रेणी',
  'आय',
  'प्रमाण पत्र संख्या',
  'प्रमाण पत्र जारी दिनांक',
  'नोटरीकृत स्वघोषणा (हाँ / नहीं)',
  'चयनित व्यवसाय',
  'अन्य विभाग से धनराशि (हाँ / नहीं)',
  'प्रशिक्षण / अनुभव प्रमाण (हाँ / नहीं)',
  'योजना की कुल प्रस्तावित लागत',
  'सहयोग की मांग',
  'लाभार्थी का अंशदान',
  'स्वीकृत धनराशि',
  'मोबाइल नंबर',
  'अभ्युक्ति',
];

const columnWidths = [7, 23, 23, 19, 19, 18, 18, 14, 11, 23, 14, 22, 16, 20, 23, 20, 22, 16, 18, 22, 18, 16, 20];
const totalColumnWidth = columnWidths.reduce((total, width) => total + width, 0);
const isMergedHeaderColumn = (column) => GROUP_HEADERS.some(
  (group) => group.from === column && group.to === column,
);
const shouldRotateHeaderCell = (rowNumber, column) => ROTATED_HEADER_COLUMNS.has(column)
  && (rowNumber === 2 ? isMergedHeaderColumn(column) : !isMergedHeaderColumn(column));

const asText = (value) => value === null || value === undefined ? '' : String(value).trim();
const isDevanagariLetterOrMark = (character) => /[\u0900-\u0963\u0971-\u097F]/.test(character);
const toExcelText = (value, fontOptions = {}) => {
  if (typeof value !== 'string' || value === '') return value;

  const segments = [];
  let currentText = '';
  let currentIsHindi = null;
  for (const character of value) {
    const isHindi = isDevanagariLetterOrMark(character);
    if (currentText && isHindi !== currentIsHindi) {
      segments.push({ text: currentText, isHindi: currentIsHindi });
      currentText = '';
    }
    currentText += character;
    currentIsHindi = isHindi;
  }
  if (currentText) segments.push({ text: currentText, isHindi: currentIsHindi });

  if (!segments.some((segment) => segment.isHindi)) return value;
  return {
    richText: segments.map(({ text, isHindi }) => ({
      text: isHindi ? toKruti(text) : text,
      font: {
        ...fontOptions,
        name: isHindi ? REPORT_FONT : LATIN_FONT,
      },
    })),
  };
};
const asNumber = (value) => {
  if (value === null || value === undefined || value === '') return '';
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : '';
};
const yesNo = (value) => {
  if (value === true || value === 'हाँ' || value === 'Yes') return 'हाँ';
  if (value === false || value === 'नहीं' || value === 'No') return 'नहीं';
  return '';
};
const parseDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  const dateValue = String(value).trim();
  const isoMatch = dateValue.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|T|\s)/);
  const dayFirstMatch = dateValue.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  const match = isoMatch
    ? [isoMatch[0], isoMatch[1], isoMatch[2], isoMatch[3]]
    : dayFirstMatch
      ? [dayFirstMatch[0], dayFirstMatch[3], dayFirstMatch[2], dayFirstMatch[1]]
      : null;
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
};
const formatDate = (value) => {
  const date = parseDate(value);
  if (!date) return '';
  return `${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`;
};
const calculateAge = (value, today = new Date()) => {
  const birthDate = parseDate(value);
  if (!birthDate) return '';
  const currentDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (birthDate > currentDate) return '';
  let age = currentDate.getFullYear() - birthDate.getFullYear();
  if (
    currentDate.getMonth() < birthDate.getMonth()
    || (currentDate.getMonth() === birthDate.getMonth() && currentDate.getDate() < birthDate.getDate())
  ) age -= 1;
  return age >= 0 ? age : '';
};
const getBirthDate = (registration) => {
  const step1 = registration.application_step_1 || {};
  const candidates = [
    step1.birth_date,
    registration.birth_date,
    registration.user?.birth_date,
    step1.date_of_birth,
    registration.date_of_birth,
    registration.user?.date_of_birth,
    registration.dob,
    registration.user?.dob,
  ];
  return candidates.find((value) => value !== null && value !== undefined && String(value).trim() !== '') || '';
};
const getProjectCostInLakhs = (registration) => {
  const amount = asNumber(
    registration.application_step_2?.application_project_cost
      ?? registration.application_step_4?.project_cost
  );
  return amount === '' ? '' : amount / 100000;
};

function mapRegistrationToRow(registration, index, today) {
  const step1 = registration.application_step_1 || {};
  const step2 = registration.application_step_2 || {};
  const step3 = registration.application_step_3 || {};
  const step4 = registration.application_step_4 || {};
  const birthDate = parseDate(getBirthDate(registration));

  return [
    index + 1,
    asText(registration.mahila_name || registration.user?.username),
    asText(step1.guardian_name),
    asText(step1.village_ward),
    asText(step1.development_project),
    yesNo(step3.domicile_proof ? true : Object.keys(step3).length ? false : null),
    asText(registration.adhar_no),
    birthDate,
    calculateAge(birthDate, today),
    asText(step2.category),
    asNumber(step2.family_income),
    asText(step2.perman_add_proof),
    parseDate(step2.certifi_issue_date),
    yesNo(step2.no_double_benefit_declaration),
    asText(step2.business),
    yesNo(step2.other_department_funds),
    yesNo(step2.experience),
    getProjectCostInLakhs(registration),
    asNumber(step2.application_support_amount ?? step4.support_amount),
    asNumber(step4.contribution),
    '',
    asText(registration.mobile || registration.user?.phone),
    asText(registration.remarks || registration.remark),
  ];
}

function applyCellBorder(cell, color = 'FFB8C6D9') {
  const side = { style: 'thin', color: { argb: color } };
  cell.border = { top: side, left: side, bottom: side, right: side };
}

function createWorkbook(rows) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Ekal Mahila Committee';
  workbook.subject = 'मुख्यमंत्री एकल महिला स्वरोजगार योजना लाभार्थी सूची';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('Sheet1', {
    views: [{ state: 'frozen', ySplit: 4 }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  worksheet.columns = columnWidths.map((width) => ({ width }));
  worksheet.properties.defaultRowHeight = 28;

  worksheet.mergeCells(1, 1, 1, COLUMN_COUNT);
  const titleCell = worksheet.getCell(1, 1);
  titleCell.value = toExcelText(WORKBOOK_TITLE, { size: 15, bold: true, color: { argb: 'FFFFFFFF' } });
  titleCell.font = { name: LATIN_FONT, size: 15, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F3B68' } };
  worksheet.getRow(1).height = 42;

  GROUP_HEADERS.forEach(({ title, from, to }) => {
    const range = from === to ? `${worksheet.getColumn(from).letter}2:${worksheet.getColumn(to).letter}3` : `${worksheet.getColumn(from).letter}2:${worksheet.getColumn(to).letter}2`;
    worksheet.mergeCells(range);
    worksheet.getCell(2, from).value = toExcelText(title, { size: 9, bold: true, color: { argb: 'FF20334F' } });
  });
  SUB_HEADERS.forEach((value, index) => {
    const column = index + 1;
    const merged = GROUP_HEADERS.some((group) => group.from === group.to && group.from === column);
    if (!merged) worksheet.getCell(3, column).value = toExcelText(value, { size: 9, bold: true, color: { argb: 'FF20334F' } });
  });

  [2, 3].forEach((rowNumber) => {
    const row = worksheet.getRow(rowNumber);
    row.height = rowNumber === 2 ? 32 : 180;
    row.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
      const rotateText = shouldRotateHeaderCell(rowNumber, columnNumber);
      cell.font = { name: LATIN_FONT, size: 9, bold: true, color: { argb: 'FF20334F' } };
      cell.alignment = {
        vertical: 'middle',
        horizontal: 'center',
        wrapText: true,
        textRotation: rotateText ? 90 : 0,
      };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowNumber === 2 ? 'FFDCE6F2' : 'FFEAF0F7' } };
      applyCellBorder(cell);
    });
  });

  const numberRow = worksheet.addRow(Array.from({ length: COLUMN_COUNT }, (_, index) => index + 1));
  numberRow.height = 20;
  numberRow.eachCell((cell) => {
    cell.font = { name: LATIN_FONT, size: 8, bold: true, color: { argb: 'FF46566C' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F5F9' } };
    applyCellBorder(cell);
  });

  rows.forEach((values, index) => {
    const row = worksheet.addRow(values.map((value) => toExcelText(value, { size: 9, color: { argb: 'FF202B3C' } })));
    row.height = 32;
    row.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
      cell.font = { name: LATIN_FONT, size: 9, color: { argb: 'FF202B3C' } };
      cell.alignment = {
        vertical: 'middle',
        horizontal: [1, 7, 8, 9, 11, 12, 13, 18, 19, 20, 21, 22].includes(columnNumber) ? 'center' : 'left',
        wrapText: true,
      };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: index % 2 ? 'FFF7F9FC' : 'FFFFFFFF' } };
      applyCellBorder(cell);
    });
    row.getCell(8).numFmt = 'dd-mm-yyyy';
    row.getCell(13).numFmt = 'dd-mm-yyyy';
    row.getCell(11).numFmt = '#,##0.00';
    row.getCell(18).numFmt = '0.00';
    [19, 20, 21].forEach((column) => { row.getCell(column).numFmt = '#,##0.00'; });
    row.getCell(7).numFmt = '@';
    row.getCell(22).numFmt = '@';
  });

  const signatureStart = worksheet.rowCount + 2;
  const signatureBlocks = [
    { start: 2, end: 6, title: 'जिला कार्यक्रम अधिकारी (सदस्य सचिव)' },
    { start: 7, end: 11, title: 'जिला समाज कल्याण अधिकारी (सदस्य)' },
    { start: 12, end: 16, title: 'लीड बैंक अधिकारी (सदस्य)' },
    { start: 17, end: 23, title: 'मुख्य विकास अधिकारी (अध्यक्ष)' },
  ];
  signatureBlocks.forEach(({ start, end, title }) => {
    worksheet.mergeCells(signatureStart, start, signatureStart, end);
    worksheet.mergeCells(signatureStart + 1, start, signatureStart + 1, end);
    const roleCell = worksheet.getCell(signatureStart, start);
    roleCell.value = toExcelText(title, { size: 9, bold: true, color: { argb: 'FF35445B' } });
    roleCell.font = { name: LATIN_FONT, size: 9, bold: true, color: { argb: 'FF35445B' } };
    roleCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    worksheet.getCell(signatureStart + 1, start).value = toExcelText('जनपद देहरादून', { size: 9, color: { argb: 'FF59677C' } });
    worksheet.getCell(signatureStart + 1, start).font = { name: LATIN_FONT, size: 9, color: { argb: 'FF59677C' } };
    worksheet.getCell(signatureStart + 1, start).alignment = { horizontal: 'center', vertical: 'middle' };
  });
  worksheet.getRow(signatureStart).height = 38;
  worksheet.getRow(signatureStart + 1).height = 24;
  worksheet.pageSetup.printArea = `A1:W${signatureStart + 1}`;

  return workbook;
}

function displayCell(value, columnIndex) {
  if (value === null || value === undefined || value === '') return '—';
  if (value instanceof Date) return formatDate(`${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`);
  if ([10, 17, 18, 19, 20].includes(columnIndex) && typeof value === 'number') {
    return value.toLocaleString('en-IN', {
      minimumFractionDigits: columnIndex === 17 ? 2 : 0,
      maximumFractionDigits: 2,
    });
  }
  return String(value);
}

export default function SecretaryExcelExport({ registrations = [] }) {
  const [showPreview, setShowPreview] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [calculationDate, setCalculationDate] = useState(() => new Date());
  const rows = useMemo(
    () => registrations.map((registration, index) => mapRegistrationToRow(registration, index, calculationDate)),
    [registrations, calculationDate],
  );

  const downloadWorkbook = async () => {
    setExporting(true);
    setExportError('');
    try {
      const workbook = createWorkbook(rows);
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: XLSX_MIME_TYPE });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Ekal-Mahila-Committee-Report-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('Excel report export failed:', error);
      setExportError(error.message || 'Excel रिपोर्ट तैयार नहीं हो सकी।');
    } finally {
      setExporting(false);
    }
  };

  const openPdfPrintDialog = (download = false) => {
    const previousTitle = document.title;
    if (download) {
      document.title = `Ekal-Mahila-Committee-Report-${new Date().toISOString().slice(0, 10)}`;
    }
    window.addEventListener('afterprint', () => {
      document.title = previousTitle;
    }, { once: true });
    window.print();
  };

  return (
    <>
      <Button
        variant="success"
        className="committee-export-button"
        onClick={() => {
          setExportError('');
          setCalculationDate(new Date());
          setShowPreview(true);
        }}
        disabled={exporting || registrations.length === 0}
      >
        {exporting ? 'Excel तैयार हो रही है…' : 'Excel रिपोर्ट निर्यात करें'}
      </Button>

      <Modal
        show={showPreview}
        onHide={() => setShowPreview(false)}
        size="xl"
        centered
        className="committee-export-modal-root"
        dialogClassName="committee-export-modal"
      >
        <Modal.Header closeButton>
          <div>
            <Modal.Title>Excel रिपोर्ट का पूर्वावलोकन</Modal.Title>
            <p className="committee-export-subtitle mb-0">{rows.length} लाभार्थी · डाउनलोड से पहले सूची जाँचें</p>
          </div>
        </Modal.Header>
        <Modal.Body>
          {exportError && <div className="alert alert-danger" role="alert">{exportError}</div>}
          <div className="committee-export-workbook-title">{WORKBOOK_TITLE}</div>
          <div className="committee-export-preview-wrap">
            <table className="committee-export-preview-table">
              <colgroup>
                {columnWidths.map((width, index) => (
                  <col key={index} style={{ width: `${(width / totalColumnWidth) * 100}%` }} />
                ))}
              </colgroup>
              <thead>
                <tr>
                  {GROUP_HEADERS.map(({ title, from, to }) => (
                    <th
                      key={`${title}-${from}`}
                      colSpan={to - from + 1}
                      rowSpan={from === to ? 2 : 1}
                      className={from === to && ROTATED_HEADER_COLUMNS.has(from) ? 'committee-export-rotated-header' : ''}
                    >
                      <span>{title}</span>
                    </th>
                  ))}
                </tr>
                <tr>
                  {SUB_HEADERS.map((title, index) => {
                    const column = index + 1;
                    return GROUP_HEADERS.some((group) => group.from === group.to && group.from === column)
                      ? null
                      : (
                        <th
                          key={`${column}-${title}`}
                          className={ROTATED_HEADER_COLUMNS.has(column) ? 'committee-export-rotated-header' : ''}
                        >
                          <span>{title}</span>
                        </th>
                      );
                  })}
                </tr>
                <tr className="committee-export-column-numbers">
                  {SUB_HEADERS.map((_, index) => <th key={index}>{index + 1}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={`${registrations[rowIndex]?.id || rowIndex}`}>
                    {row.map((value, columnIndex) => (
                      <td key={columnIndex}>{displayCell(value, columnIndex)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="committee-export-pdf-note">
            PDF डाउनलोड के लिए प्रिंट विंडो में “Save as PDF” चुनें।
          </div>
          <Button variant="outline-primary" onClick={() => openPdfPrintDialog()}>
            PDF देखें
          </Button>
          <Button variant="outline-danger" onClick={() => openPdfPrintDialog(true)}>
            PDF डाउनलोड करें
          </Button>
          <Button variant="outline-secondary" onClick={() => setShowPreview(false)}>बंद करें</Button>
          <Button variant="success" onClick={downloadWorkbook} disabled={exporting || rows.length === 0}>
            {exporting ? 'डाउनलोड तैयार हो रहा है…' : 'Excel डाउनलोड करें'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
