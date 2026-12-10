import { getBankDetailRows } from './applicationDisplay.js';

const PREVIEW_STEP_SECTIONS = [
  ['application_step_1', 'व्यक्तिगत जानकारी'],
  ['application_step_2', 'पात्रता, आय, व्यवसाय एवं परियोजना'],
  ['application_step_3', 'दस्तावेज एवं घोषणा'],
  ['application_step_4', 'व्यवसाय विवरण सम्बन्धी प्रपत्र'],
];

const PREVIEW_FIELD_LABELS = {
  adhar_no: 'आधार कार्ड संख्या',
  email: 'ईमेल',
  guardian_name: 'पिता / पति का नाम',
  mother_name: 'माता का नाम',
  village_ward: 'ग्राम / वार्ड का नाम',
  development_project: 'बाल विकास परियोजना का नाम',
  birth_date: 'जन्म तिथि',
  category: 'वर्ग / श्रेणी',
  family_income: 'पारिवारिक आय',
  certifi_issue_date: 'प्रमाण-पत्र जारी दिनांक',
  perman_add_proof: 'स्थायी निवास प्रमाण-पत्र संख्या',
  pension_details: 'पेंशन का विवरण',
  business: 'चयनित व्यवसाय का नाम',
  other_department_funds: 'चयनित व्यवसाय हेतु अन्य विभाग से धनराशि प्राप्त हुई है या नहीं',
  other_department_name: 'विभाग का नाम',
  other_department_amount: 'प्राप्त राशि (₹)',
  no_double_benefit_declaration: 'दोहरा लाभ सम्बन्धी नोटरीकृत स्वघोषणा प्रमाण-पत्र संलग्न है या नहीं',
  experience: 'चयनित व्यवसाय से सम्बन्धित प्रशिक्षण / अनुभव',
  application_project_cost: 'योजना की प्रस्तावित कुल लागत / धनराशि (₹)',
  application_support_amount: 'योजना के तहत मांगी गई सहयोग धनराशि',
  application_contribution_source: 'लाभार्थी द्वारा देय 25% का माध्यम',
  photo: 'स्वप्रमाणित फोटो',
  domicile_proof: 'स्थायी / मूल निवास प्रमाण-पत्र',
  birth_proof: 'जन्म तिथि का प्रमाण-पत्र',
  category_proof: 'वर्ग / श्रेणी का प्रमाण-पत्र',
  income_proof: 'पारिवारिक आय का प्रमाण-पत्र',
  pension_proof: 'पेंशन प्रमाण-पत्र',
  bank_passbook_file: 'बैंक पासबुक / वेतन विवरण',
  no_double_benefit_proof: 'दोहरा लाभ सम्बन्धी नोटरीकृत स्वघोषणा प्रमाण-पत्र',
  declarant_name: 'आवेदक का नाम',
  signature_name: 'महिला आवेदक के हस्ताक्षर',
  business_name: 'व्यवसाय का नाम',
  business_district: 'जनपद',
  business_block: 'विकासखण्ड / तहसील',
  business_locality: 'ग्राम / मोहल्ला / तोक',
  workplace_type: 'दुकान / कार्यस्थल का विवरण',
  annual_rent: 'यदि किराये पर, तो अनुमानित वार्षिक किराया (₹)',
  project_cost: 'व्यवसाय / रोजगार की कुल प्रस्तावित धनराशि (₹)',
  support_amount: 'मांगी गई सहयोग धनराशि (75%)',
  contribution: 'लाभार्थी द्वारा देय 25% अंशदान',
  contribution_source: 'लाभार्थी द्वारा देय 25% अंशदान का स्रोत',
  bank_loan_details: 'बैंक ऋण (25%) लिये जाने की दशा में बैंक का विवरण',
  linked_bank_account_details: 'प्रथम किश्त हेतु आधार से लिंक बैंक खाते का पूर्ण विवरण',
  contribution_account_details: '25% स्वयं के अंशदान अथवा बैंक ऋण का विवरण',
  material_description1: 'परिसम्पत्ति एवं अन्य व्यावसायिक सामग्री 1',
  material_cost1: 'कुल प्रस्तावित लागत, सामग्री 1 (₹)',
  material_description2: 'परिसम्पत्ति एवं अन्य व्यावसायिक सामग्री 2',
  material_cost2: 'कुल प्रस्तावित लागत, सामग्री 2 (₹)',
  material_description3: 'परिसम्पत्ति एवं अन्य व्यावसायिक सामग्री 3',
  material_cost3: 'कुल प्रस्तावित लागत, सामग्री 3 (₹)',
  material_description4: 'परिसम्पत्ति एवं अन्य व्यावसायिक सामग्री 4',
  material_cost4: 'कुल प्रस्तावित लागत, सामग्री 4 (₹)',
  other_material: 'अन्य आवश्यक सामग्री',
  other_material_cost: 'कुल प्रस्तावित लागत, अन्य आवश्यक सामग्री (₹)',
};

const DOCUMENT_PREVIEW_FIELDS = new Set([
  'photo', 'domicile_proof', 'birth_proof', 'category_proof',
  'income_proof', 'pension_proof', 'bank_passbook_file', 'no_double_benefit_proof',
]);

const isPresent = (value) => value !== null && value !== undefined && value !== '';

export const getApplicationPreviewLabel = (name) => PREVIEW_FIELD_LABELS[name] || 'अन्य जानकारी';

export const formatApplicationPreviewValue = (value) => {
  if (!isPresent(value)) return '-';
  if (typeof value === 'boolean') return value ? 'हाँ' : 'नहीं';
  if (Array.isArray(value) || typeof value === 'object') return JSON.stringify(value, null, 2);
  return String(value);
};

export function getApplicationPreviewSections(record) {
  const applicantRows = [];
  if (isPresent(record?.adhar_no)) {
    applicantRows.push({
      key: 'adhar_no',
      label: getApplicationPreviewLabel('adhar_no'),
      value: record.adhar_no,
    });
  }
  const email = record?.user?.email || record?.email;
  if (isPresent(email)) {
    applicantRows.push({
      key: 'email',
      label: getApplicationPreviewLabel('email'),
      value: email,
    });
  }

  return [
    { title: 'आवेदक का विवरण', rows: applicantRows },
    ...PREVIEW_STEP_SECTIONS.map(([stepKey, title]) => {
      const step = record?.[stepKey] || {};
      const rows = Object.entries(step).flatMap(([key, value]) => {
        if (['id', 'user', 'registration', 'created_at', 'updated_at', 'status'].includes(key)) return [];
        if (key === 'bank_details') {
          return getBankDetailRows(value).map(({ label, value: bankValue }, index) => ({
            key: `bank_details-${index}`,
            label,
            value: bankValue,
          }));
        }
        if (!isPresent(value)) return [];
        return [{
          key,
          label: getApplicationPreviewLabel(key),
          value,
          file: DOCUMENT_PREVIEW_FIELDS.has(key),
        }];
      });
      return { title, rows };
    }),
  ];
}
