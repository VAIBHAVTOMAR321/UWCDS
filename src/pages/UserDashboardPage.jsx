import React, { useEffect, useRef, useState } from 'react';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import UserHeader from '../components/UserHeader.jsx';
import UserLeftNav from '../components/UserLeftNav.jsx';
import { API_BASE_URL } from '../services/apiConfig.js';
import { getApplicationFileName, getBankDetailRows, resolveApplicationFileUrl } from '../utils/applicationDisplay.js';
import './UserDashboardPage.css';
import '../styles/application-preview.css';

const CDPO_DROPDOWN_URL = 'https://mahadevaaya.com/wecdallaward/wecdallaward_backend/api/cdpo-dropdown/';

const getCsrfToken = () => {
  const cookie = document.cookie.split('; ').find((item) => item.startsWith('csrftoken='));
  return cookie ? decodeURIComponent(cookie.split('=').slice(1).join('=')) : '';
};

async function requestApplicationApi(endpoint, method = 'GET', body = null, allowRefresh = true) {
  const csrfToken = getCsrfToken();
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(!isFormData && body ? { 'Content-Type': 'application/json' } : {}),
      ...(method !== 'GET' && csrfToken ? { 'X-CSRFToken': csrfToken } : {}),
    },
    ...(body ? { body: isFormData ? body : JSON.stringify(body) } : {}),
  });

  if (response.status === 401 && allowRefresh) {
    const refreshResponse = await fetch(`${API_BASE_URL}refresh-token/`, {
      method: 'POST',
      credentials: 'include',
      headers: csrfToken ? { 'X-CSRFToken': csrfToken } : {},
    });
    if (refreshResponse.ok) return requestApplicationApi(endpoint, method, body, false);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    const error = new Error(data.message || data.detail || data.error || `${endpoint} request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

async function fetchCdpoDropdownOptions(params = {}) {
  const url = new URL(CDPO_DROPDOWN_URL);
  Object.entries(params).forEach(([name, value]) => url.searchParams.set(name, value));
  const response = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('जनपद/विकासखण्ड API ने अमान्य प्रतिक्रिया दी।');
  }
  if (!response.ok || data.success !== true || !Array.isArray(data.data)) {
    throw new Error(data.message || data.detail || data.error || `जनपद/विकासखण्ड सूची लोड नहीं हुई (${response.status})।`);
  }
  return data.data;
}

const STEP_FIELDS = {
  step1: ['guardianName', 'motherName', 'villageWard', 'developmentProject', 'birthDate'],
  step2: ['category', 'familyIncome', 'certificateIssueDate', 'permanentAddressProof', 'pensionDetails', 'business', 'otherDepartmentFunds', 'otherDepartmentName', 'otherDepartmentAmount', 'noDoubleBenefitDeclaration', 'experience', 'applicationProjectCost', 'applicationSupportAmount', 'applicationContributionSource'],
  step3: ['photo', 'domicileProof', 'birthProof', 'categoryProof', 'incomeProof', 'pensionProof', 'noDoubleBenefitProof', 'bankPassbookFile', 'declarantName', 'signatureName'],
  step4: ['businessName', 'businessDistrict', 'businessBlock', 'businessLocality', 'workplaceType', 'annualRent', 'projectCost', 'supportAmount', 'contribution', 'contributionSource', 'bankLoanDetails', 'linkedBankAccountDetails', 'contributionAccountDetails', 'bankDetailAccountHolder', 'bankDetailBankName', 'bankDetailBranch', 'bankDetailIfsc', 'materialDescription1', 'materialCost1', 'materialDescription2', 'materialCost2', 'materialDescription3', 'materialCost3', 'materialDescription4', 'materialCost4', 'otherMaterial', 'otherMaterialCost'],
};
const API_FIELD_NAMES = {
  permanentAddressProof: 'perman_add_proof',
  certificateIssueDate: 'certifi_issue_date',
};
const EDITABLE_AFTER_FINAL_SUBMIT = ['permanentAddressProof', 'certificateIssueDate'];
const STEP4_BANK_DETAIL_FIELDS = [
  'bankDetailAccountHolder',
  'bankDetailBankName',
  'bankDetailBranch',
  'bankDetailIfsc',
];
const MAX_FAMILY_INCOME = 72000;
const MAX_PROJECT_COST = 200000;
const MAX_SUPPORT_AMOUNT = 150000;
const SUPPORT_RATE = 0.75;
const CERTIFICATE_ISSUE_DATE_MIN = '2025-07-01';
const CERTIFICATE_ISSUE_DATE_MAX = '2026-07-01';

const toLegacyApiFieldName = (name) => name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
const toApiFieldName = (name) => API_FIELD_NAMES[name] || toLegacyApiFieldName(name);
const yesNoToBoolean = (value) => value === 'हाँ' || value === 'Yes' || value === true;
const booleanToYesNo = (value) => value === true ? 'हाँ' : value === false ? 'नहीं' : '';
const normalizeStatus = (status) => typeof status === 'string'
  ? status.trim().toLowerCase().replace(/[\s_-]+/g, '')
  : status;
const isStepSubmitted = (step, status) => {
  const normalized = normalizeStatus(status);
  if (step === 'step4') return normalized === 'complete' || normalized === 'completed';
  return status === true || [step, 'submitted', 'complete', 'completed'].includes(normalized);
};
const MAX_TEXT_FIELD_WORDS = 150;
const TEXT_FIELD_SELECTOR = 'input:not([type]), input[type="text"], textarea';
const countWords = (value) => String(value ?? '').trim().split(/\s+/).filter(Boolean).length;
const setWordLimitValidity = (field) => {
  if (!field.matches(TEXT_FIELD_SELECTOR)) return;
  field.setCustomValidity(countWords(field.value) > MAX_TEXT_FIELD_WORDS
    ? `अधिकतम ${MAX_TEXT_FIELD_WORDS} शब्द दर्ज करें।`
    : '');
};

const DISTRICT_LABELS = {
  almora: 'अल्मोड़ा',
  bageshwar: 'बागेश्वर',
  chamoli: 'चमोली',
  champawat: 'चम्पावत',
  dehradun: 'देहरादून',
  haridwar: 'हरिद्वार',
  nainital: 'नैनीताल',
  'pauri garhwal': 'पौड़ी गढ़वाल',
  pithoragarh: 'पिथौरागढ़',
  rudraprayag: 'रुद्रप्रयाग',
  'tehri garhwal': 'टिहरी गढ़वाल',
  'udham singh nagar': 'ऊधम सिंह नगर',
  uttarkashi: 'उत्तरकाशी',
};

const PREVIEW_STEP_SECTIONS = [
  ['application_step_1', 'व्यक्तिगत जानकारी'],
  ['application_step_2', 'पात्रता, आय, व्यवसाय एवं परियोजना'],
  ['application_step_3', 'दस्तावेज एवं घोषणा'],
  ['application_step_4', 'व्यवसाय विवरण सम्बन्धी प्रपत्र'],
];
const PREVIEW_FIELD_LABELS = {
  id: 'पंजीकरण संख्या',
  unique_id: 'यूज़र आईडी',
  mahila_name: 'महिला का नाम',
  mobile: 'मोबाइल नम्बर',
  email: 'ईमेल',
  adhar_no: 'आधार कार्ड संख्या',
  district: 'जनपद',
  scheme_name: 'योजना',
  guardian_name: 'पिता / पति का नाम',
  mother_name: 'माता का नाम',
  village_ward: 'ग्राम / वार्ड',
  development_project: 'बाल विकास परियोजना',
  birth_date: 'जन्म तिथि',
  family_income: 'पारिवारिक आय',
  certifi_issue_date: 'प्रमाण-पत्र जारी दिनांक',
  perman_add_proof: 'स्थायी निवास प्रमाण-पत्र संख्या',
  pension_details: 'पेंशन का विवरण',
  application_project_cost: 'प्रस्तावित परियोजना लागत',
  application_support_amount: 'मांगी गई सहयोग राशि',
  application_contribution_source: 'अंशदान का माध्यम',
  business_name: 'व्यवसाय का नाम',
  business_district: 'व्यवसाय जनपद',
  business_block: 'विकासखण्ड / तहसील',
  business_locality: 'ग्राम / मोहल्ला / तोक',
  workplace_type: 'कार्यस्थल का प्रकार',
  project_cost: 'परियोजना लागत',
  support_amount: 'सहयोग राशि',
  contribution: 'लाभार्थी का अंशदान',
  contribution_source: 'अंशदान का स्रोत',
  bank_details: 'बैंक विवरण',
  bank_detail_account_holder: 'खाताधारक का नाम',
  bank_detail_bank_name: 'बैंक का नाम',
  bank_detail_branch: 'बैंक शाखा का नाम',
  bank_detail_ifsc: 'IFSC कोड',
  account_holder_name: 'खाताधारक का नाम',
  bank_name: 'बैंक का नाम',
  branch_name: 'बैंक शाखा का नाम',
  ifsc_code: 'IFSC कोड',
  photo: 'स्वप्रमाणित फोटो',
  domicile_proof: 'स्थायी निवास प्रमाण',
  birth_proof: 'जन्म तिथि प्रमाण',
  category_proof: 'श्रेणी प्रमाण',
  income_proof: 'आय प्रमाण',
  pension_proof: 'पेंशन प्रमाण',
  bank_passbook_file: 'बैंक पासबुक / वेतन विवरण',
  no_double_benefit_proof: 'दोहरा लाभ स्वघोषणा प्रमाण',
  declarant_name: 'घोषणाकर्ता का नाम',
  signature_name: 'हस्ताक्षर का नाम',
};
const DOCUMENT_PREVIEW_FIELDS = new Set([
  'photo', 'domicile_proof', 'birth_proof', 'category_proof',
  'income_proof', 'pension_proof', 'bank_passbook_file', 'no_double_benefit_proof',
]);
const isPreviewImage = (path) => /\.(jpe?g|png|gif|webp|bmp|svg)(?:[?#].*)?$/i.test(path);
const previewLabel = (name) => PREVIEW_FIELD_LABELS[name]
  || name.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
const previewValue = (value) => {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'boolean') return value ? 'हाँ' : 'नहीं';
  if (Array.isArray(value) || typeof value === 'object') return JSON.stringify(value, null, 2);
  return String(value);
};

/** Converted from the supplied userdashboard.html; original wording and structure retained. */
export default function UserDashboardPage() {
  const applicationFormRef = useRef(null);
  const registrationIdRef = useRef(null);
  const [registrationMessage, setRegistrationMessage] = useState('पंजीकरण विवरण लोड हो रहा है…');
  const [registrationError, setRegistrationError] = useState(false);
  const [maskedAadhaar, setMaskedAadhaar] = useState('');
  const [step1SaveMessage, setStep1SaveMessage] = useState('');
  const [step1SaveError, setStep1SaveError] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewConfirmed, setPreviewConfirmed] = useState(false);
  const [isFinalSubmitted, setIsFinalSubmitted] = useState(false);
  const [finalizedPreview, setFinalizedPreview] = useState(null);
  const [finalizedPreviewLoading, setFinalizedPreviewLoading] = useState(false);
  const [finalizedPreviewError, setFinalizedPreviewError] = useState('');
  const [localPhotoPreviewUrl, setLocalPhotoPreviewUrl] = useState('');

  const businessFormRef = useRef(null);
  const previewConfirmedRef = useRef(false);
  const savedValuesRef = useRef({ step1: {}, step2: {}, step3: {}, step4: {} });
  const stepCompletionRef = useRef({ step1: false, step2: false, step3: false, step4: false });
  const timersRef = useRef({});
  const savingRef = useRef({});
  const [stepMessages, setStepMessages] = useState({});

  useEffect(() => {
    if (!isPreviewOpen || isFinalSubmitted) return undefined;
    const photoInput = applicationFormRef.current?.elements.namedItem('photo');
    const photoFile = photoInput?.files?.[0];
    if (!photoFile || (!photoFile.type.startsWith('image/') && !isPreviewImage(photoFile.name))) {
      setLocalPhotoPreviewUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(photoFile);
    setLocalPhotoPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [isPreviewOpen, isFinalSubmitted]);

  const loadFinalizedPreview = async () => {
    setFinalizedPreviewLoading(true);
    setFinalizedPreviewError('');
    try {
      const response = await requestApplicationApi('all-step-print-preview/', 'GET');
      const records = Array.isArray(response.data) ? response.data : [];
      const registrationId = registrationIdRef.current;
      if (!registrationId) throw new Error('पंजीकरण संख्या उपलब्ध नहीं है।');
      const record = records.find((item) =>
        String(item.id ?? item.registration ?? item.application_step_1?.registration) === String(registrationId)
      );
      if (!record) throw new Error('जमा किए गए आवेदन का पूर्वावलोकन उपलब्ध नहीं है।');
      setFinalizedPreview(record);
    } catch (error) {
      console.error(error);
      setFinalizedPreviewError(error.message || 'आवेदन का पूर्वावलोकन लोड नहीं हो सका।');
    } finally {
      setFinalizedPreviewLoading(false);
    }
  };

  const openPreview = () => {
    setIsPreviewOpen(true);
    if (isFinalSubmitted) loadFinalizedPreview();
  };

  const buildFinalizedPreviewSections = (record) => {
    const applicantFields = ['adhar_no'];
    const applicantRows = applicantFields
      .filter((name) => record[name] !== null && record[name] !== undefined && record[name] !== '')
      .map((name) => ({ label: previewLabel(name), value: previewValue(record[name]) }));
    if (record.user?.email) {
      applicantRows.push({ label: previewLabel('email'), value: record.user.email });
    }
    return [
      { title: 'आवेदक का विवरण', rows: applicantRows },
      ...PREVIEW_STEP_SECTIONS.map(([key, title]) => {
        const step = record[key] || {};
        const rows = Object.entries(step).flatMap(([name, value]) => {
          if (['id', 'user', 'registration', 'created_at', 'updated_at', 'status'].includes(name)) return [];
          if (name === 'bank_details') {
            return getBankDetailRows(value).map(({ label, value: bankValue }) => ({ label, value: bankValue }));
          }
          if (value === null || value === '') return [];
          return [{ label: previewLabel(name), value, file: DOCUMENT_PREVIEW_FIELDS.has(name) }];
        });
        return { title, rows };
      }),
    ];
  };

  useEffect(() => {
    let isMounted = true;
    const mainForm = applicationFormRef.current;
    const businessForm = businessFormRef.current;
    const forms = { step1: mainForm, step2: mainForm, step3: mainForm, step4: businessForm };
    const sections = mainForm ? Array.from(mainForm.querySelectorAll('[data-form-step]')) : [];
    const businessSection = businessForm?.querySelector('.business-details-section');
    let currentStep = 0;
    let projectRequestId = 0;

    const setMessage = (step, message, error = false) => {
      if (isMounted) {
        setStepMessages((previous) => ({ ...previous, [step]: { message, error } }));
        if (step === 'step1') { setStep1SaveMessage(message); setStep1SaveError(error); }
      }
    };
    const validationKey = (field) => field.type === 'radio'
      ? `radio-${field.name}`
      : `field-${field.name || field.id}`;
    const relatedControls = (container, field) => field.type === 'radio'
      ? Array.from(container.querySelectorAll('input[type="radio"]')).filter((control) => control.name === field.name)
      : [field];
    const clearRequiredError = (container, field) => {
      const key = validationKey(field);
      const error = Array.from(container.querySelectorAll('[data-required-error-for]'))
        .find((element) => element.dataset.requiredErrorFor === key);
      if (!error) return;
      relatedControls(container, field).forEach((control) => {
        control.setAttribute('aria-invalid', 'false');
        const descriptions = (control.getAttribute('aria-describedby') || '')
          .split(/\s+/)
          .filter((id) => id && id !== error.id);
        if (descriptions.length) control.setAttribute('aria-describedby', descriptions.join(' '));
        else control.removeAttribute('aria-describedby');
      });
      error.remove();
    };
    const validateRequiredFields = (container) => {
      const requiredFields = Array.from(container.querySelectorAll(
        `input[required], select[required], textarea[required], ${TEXT_FIELD_SELECTOR}`
      ))
        .filter((field) => !field.disabled && field.offsetParent !== null);
      let firstInvalid = null;
      requiredFields.forEach((field) => {
        setWordLimitValidity(field);
        if (field.checkValidity()) {
          clearRequiredError(container, field);
          return;
        }

        if (!firstInvalid) firstInvalid = field;
        const key = validationKey(field);
        const controls = relatedControls(container, field);
        const errorTarget = field.closest('.field') || field.closest('.choice-fieldset') || field.parentElement;
        const formId = container.closest('form')?.id || 'application-form';
        const errorId = `${formId}-${key.replace(/[^a-zA-Z0-9_-]/g, '-')}-error`;
        let error = Array.from(container.querySelectorAll('[data-required-error-for]'))
          .find((element) => element.dataset.requiredErrorFor === key);
        if (!error) {
          error = document.createElement('small');
          error.className = 'field-error';
          error.id = errorId;
          error.dataset.requiredErrorFor = key;
          error.setAttribute('role', 'alert');
          errorTarget?.appendChild(error);
        }
        if (field.validity.valueMissing) {
          error.textContent = 'This field is required.';
        } else if (field.name === 'familyIncome' && field.validity.rangeOverflow) {
          error.textContent = 'पारिवारिक आय ₹72,000 से अधिक नहीं हो सकती।';
        } else if (field.name === 'applicationProjectCost' && field.validity.rangeOverflow) {
          error.textContent = 'परियोजना की कुल लागत ₹2,00,000 से अधिक नहीं हो सकती।';
        } else if (field.name === 'certificateIssueDate' && (field.validity.rangeUnderflow || field.validity.rangeOverflow)) {
          error.textContent = 'प्रमाण-पत्र 01 जुलाई 2025 से 01 जुलाई 2026 के बीच जारी होना चाहिए।';
        } else {
          error.textContent = field.validationMessage;
        }
        controls.forEach((control) => {
          control.setAttribute('aria-invalid', 'true');
          const descriptions = (control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
          if (!descriptions.includes(errorId)) descriptions.push(errorId);
          control.setAttribute('aria-describedby', descriptions.join(' '));
        });
      });
      return firstInvalid;
    };
    const fieldFor = (form, name) => form?.elements.namedItem(name);
    const getValue = (form, name) => {
      const field = fieldFor(form, name);
      if (!field) return '';
      if (field instanceof RadioNodeList) return field.value || '';
      if (field.type === 'file') return field.files?.[0] || null;
      return String(field.value ?? '').trim();
    };
    const setValue = (form, name, value) => {
      const field = fieldFor(form, name);
      if (!field || value === undefined || value === null) return;
      if (field instanceof RadioNodeList) {
        const radioValue = typeof value === 'boolean' ? booleanToYesNo(value) : String(value);
        Array.from(field).forEach((radio) => { radio.checked = radio.value === radioValue; });
        return;
      }
      if (field.type === 'file') return; // Browsers do not allow setting a file input programmatically.
      field.value = String(value);
      setWordLimitValidity(field);
    };
    const syncStep2CostsToStep4 = () => {
      const costs = [
        ['applicationProjectCost', 'projectCost'],
        ['applicationSupportAmount', 'supportAmount'],
      ];
      costs.forEach(([sourceName, targetName]) => {
        const value = getValue(mainForm, sourceName);
        setValue(businessForm, targetName, value);
        savedValuesRef.current.step4[targetName] = normalizePayloadValue('step4', targetName, value);
      });
    };
    const updateStep2AmountFields = (autoCalculateSupport = false) => {
      const familyIncomeField = fieldFor(mainForm, 'familyIncome');
      const projectCostField = fieldFor(mainForm, 'applicationProjectCost');
      const supportField = fieldFor(mainForm, 'applicationSupportAmount');
      const projectCostValue = getValue(mainForm, 'applicationProjectCost');
      const projectCost = Number(projectCostValue);
      const supportLimit = projectCostValue && Number.isFinite(projectCost) && projectCost > 0
        ? Math.min(MAX_SUPPORT_AMOUNT, Math.floor(projectCost * SUPPORT_RATE))
        : 0;
      if (supportField) {
        supportField.max = String(supportLimit);
        if (autoCalculateSupport) supportField.value = projectCostValue ? String(supportLimit) : '';
        supportField.setCustomValidity(
          Number(getValue(mainForm, 'applicationSupportAmount')) > supportLimit
            ? `सहयोग राशि परियोजना लागत की 75% (${supportLimit} रुपये) से अधिक नहीं हो सकती।`
            : ''
        );
      }
      if (familyIncomeField) familyIncomeField.max = String(MAX_FAMILY_INCOME);
      if (projectCostField) projectCostField.max = String(MAX_PROJECT_COST);
      syncStep2CostsToStep4();
      return {
        supportLimit,
        invalidField: [
          familyIncomeField,
          projectCostField,
          supportField,
        ].find((field) => field && (
          field.validity.rangeOverflow
          || field.validity.rangeUnderflow
          || field.validity.stepMismatch
          || field.validity.badInput
          || field.validity.customError
        )),
      };
    };
    const refreshConditionalFields = () => {
      const fundsYes = yesNoToBoolean(getValue(mainForm, 'otherDepartmentFunds'));
      const pensionEntered = Boolean(getValue(mainForm, 'pensionDetails'));
      const noDoubleYes = yesNoToBoolean(getValue(mainForm, 'noDoubleBenefitDeclaration'));
      const workplace = getValue(businessForm, 'workplaceType');
      const bankLoan = getValue(businessForm, 'contributionSource') === 'बैंक ऋण';
      const toggle = (selector, visible) => {
        const element = document.querySelector(selector);
        if (element) element.hidden = !visible;
      };
      toggle('[data-funds-details]', fundsYes);
      toggle('[data-conditional-upload="pensionDetails"]', pensionEntered);
      toggle('[data-conditional-upload="noDoubleBenefitDeclaration"]', noDoubleYes);
      toggle('[data-rent-details]', workplace === 'किराये का');
      toggle('[data-bank-loan-details]', bankLoan);
      const requiredWhenVisible = [
        ['[data-conditional-upload="pensionDetails"] input', pensionEntered],
        ['[data-conditional-upload="noDoubleBenefitDeclaration"] input', noDoubleYes],
        ['[data-rent-details] input', workplace === 'किराये का'],
        ['[data-bank-loan-details] textarea', bankLoan],
      ];
      requiredWhenVisible.forEach(([selector, required]) => {
        const field = document.querySelector(selector);
        if (field && !field.dataset.existingUploaded) field.required = required;
      });
    };
    const normalizePayloadValue = (step, name, value) => {
      if (step === 'step2' && ['otherDepartmentFunds', 'noDoubleBenefitDeclaration', 'experience'].includes(name)) {
        return value === '' ? null : yesNoToBoolean(value);
      }
      if (['familyIncome', 'otherDepartmentAmount', 'applicationProjectCost', 'applicationSupportAmount', 'annualRent', 'projectCost', 'supportAmount', 'contribution', 'materialCost1', 'materialCost2', 'materialCost3', 'materialCost4', 'otherMaterialCost'].includes(name)) {
        return value === '' ? null : Number(value);
      }
      return value === '' ? (name === 'birthDate' ? null : '') : value;
    };
    const getComparable = (step, name, form) => {
      const value = getValue(form, name);
      if (value instanceof File) return value;
      return normalizePayloadValue(step, name, value);
    };
    const updateSavedValue = (step, name, value) => {
      if (step === 'step3' && fieldFor(forms[step], name)?.type === 'file') {
        savedValuesRef.current[step][name] = value.name;
      } else {
        savedValuesRef.current[step][name] = value;
      }
    };
    const isSame = (a, b) => {
      if (a instanceof File || b instanceof File) return a === b;
      return String(a ?? '') === String(b ?? '');
    };

    const loadRecord = (step, response) => {
      const payload = response?.data ?? response?.results ?? response;
      const stepPayload = payload?.[step] ?? payload;
      const records = Array.isArray(stepPayload)
        ? stepPayload
        : Array.isArray(stepPayload?.results)
          ? stepPayload.results
          : [];
      return records.find((record) => String(record.registrationId ?? record.registration_id ?? record.registration) === String(registrationIdRef.current))
        || records[0]
        || (stepPayload && typeof stepPayload === 'object' && !Array.isArray(stepPayload) ? stepPayload : {});
    };
    const getRecordValue = (record, name) => {
      if (record[name] !== undefined) return record[name];
      if (record[toApiFieldName(name)] !== undefined) return record[toApiFieldName(name)];
      return record[toLegacyApiFieldName(name)];
    };
    const updateStepCompletion = (step, record) => {
      if (!record || !Object.prototype.hasOwnProperty.call(record, 'status')) return;
      stepCompletionRef.current[step] = isStepSubmitted(step, record.status);
    };
    const showExistingFile = (form, name, url) => {
      if (!url) return;
      const input = fieldFor(form, name);
      if (!input) return;
      input.required = false;
      input.dataset.existingUploaded = 'true';
      let link = input.parentElement?.querySelector(`[data-existing-file="${name}"]`);
      if (!link) {
        link = document.createElement('a');
        link.dataset.existingFile = name;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'पहले से अपलोड दस्तावेज देखें';
        input.parentElement?.appendChild(link);
      }
      link.href = url;
    };

    const loadStep = async (step) => {
      const endpoint = `application/${step}/`;
      const response = await requestApplicationApi(endpoint, 'GET');
      if (!isMounted) return;
      const record = loadRecord(step, response);
      updateStepCompletion(step, record);
      const form = forms[step];
      if (step === 'step4') {
        const bankDetails = getRecordValue(record, 'bank_details');
        STEP4_BANK_DETAIL_FIELDS.forEach((name, index) => {
          const value = getRecordValue(record, name)
            ?? (Array.isArray(bankDetails) ? bankDetails[index] : bankDetails?.[name]);
          setValue(form, name, value ?? '');
          savedValuesRef.current.step4[name] = normalizePayloadValue(step, name, value ?? '');
        });
      }
      STEP_FIELDS[step].forEach((name) => {
        if (step === 'step4' && STEP4_BANK_DETAIL_FIELDS.includes(name)) return;
        if (step === 'step3' && ['photo', 'domicileProof', 'birthProof', 'categoryProof', 'incomeProof', 'pensionProof', 'noDoubleBenefitProof', 'bankPassbookFile'].includes(name)) {
          const url = getRecordValue(record, name);
          if (url) {
            showExistingFile(form, name, url);
            savedValuesRef.current[step][name] = '';
            return;
          }
        }
        let value = getRecordValue(record, name);
        if (name === 'birthDate' && typeof value === 'string') value = value.slice(0, 10);
        if (step === 'step2' && ['otherDepartmentFunds', 'noDoubleBenefitDeclaration', 'experience'].includes(name)) value = booleanToYesNo(value);
        setValue(form, name, value ?? '');
        savedValuesRef.current[step][name] = normalizePayloadValue(step, name, value ?? '');
      });
      if (step === 'step2') {
        updateStep2AmountFields(!getValue(form, 'applicationSupportAmount'));
      } else if (step === 'step4') {
        syncStep2CostsToStep4();
        const total = ['materialCost1', 'materialCost2', 'materialCost3', 'materialCost4', 'otherMaterialCost']
          .reduce((sum, name) => sum + (Number(getValue(form, name)) || 0), 0);
        const output = form?.querySelector('[data-material-total]');
        if (output) output.textContent = total.toLocaleString('en-IN');
      }
    };

    const getDropdownNames = (records, field) => Array.from(new Set(
      records.map((record) => typeof record?.[field] === 'string' ? record[field].trim() : '').filter(Boolean)
    ));
    const populateSelect = (select, placeholder, options) => {
      select.replaceChildren(new Option(placeholder, ''));
      options.forEach((value) => select.add(new Option(value, value)));
    };
    const normalizeDistrict = (value) => {
      const normalized = String(value ?? '').trim().toLowerCase().replace(/[^a-z]/g, '');
      if (normalized === 'nainital') return 'nanital';
      if (normalized === 'udhamsinghnagar') return 'udamsinghnagar';
      return normalized;
    };
    const loadBusinessProjects = async (district, selectedProject = '') => {
      const projectField = fieldFor(businessForm, 'businessBlock');
      if (!projectField) return;
      const requestId = ++projectRequestId;
      projectField.disabled = true;
      populateSelect(projectField, district ? 'विकासखण्ड लोड हो रहे हैं…' : 'पहले जनपद चुनें', []);
      if (!district) return;

      try {
        const records = await fetchCdpoDropdownOptions({ district });
        if (!isMounted || requestId !== projectRequestId) return;
        const projects = getDropdownNames(records, 'project_name');
        populateSelect(projectField, projects.length ? 'विकासखण्ड चुनें' : 'कोई विकासखण्ड उपलब्ध नहीं', projects);
        const selected = projects.find((project) =>
          project.toLowerCase() === String(selectedProject ?? '').trim().toLowerCase()
        ) || '';
        projectField.value = selected;
        projectField.disabled = projects.length === 0;
        savedValuesRef.current.step4.businessBlock = selected;
      } catch (error) {
        if (!isMounted || requestId !== projectRequestId) return;
        populateSelect(projectField, 'विकासखण्ड लोड नहीं हो सका', []);
        setMessage('step4', error.message || 'विकासखण्ड सूची लोड नहीं हो सकी।', true);
      }
    };
    const loadBusinessDistricts = async (selectedDistrict, selectedProject) => {
      const districtField = fieldFor(businessForm, 'businessDistrict');
      if (!districtField) return;
      districtField.disabled = true;
      populateSelect(districtField, 'जनपद लोड हो रहे हैं…', []);
      try {
        const records = await fetchCdpoDropdownOptions();
        if (!isMounted) return;
        const districts = getDropdownNames(records, 'district');
        populateSelect(districtField, districts.length ? 'जनपद चुनें' : 'कोई जनपद उपलब्ध नहीं', districts);
        const matchedDistrict = districts.find((district) => normalizeDistrict(district) === normalizeDistrict(selectedDistrict)) || '';
        districtField.value = matchedDistrict;
        districtField.disabled = true;
        savedValuesRef.current.step4.businessDistrict = matchedDistrict;
        await loadBusinessProjects(matchedDistrict, selectedProject);
      } catch (error) {
        if (!isMounted) return;
        populateSelect(districtField, 'जनपद लोड नहीं हो सका', []);
        setMessage('step4', error.message || 'जनपद सूची लोड नहीं हो सकी।', true);
      }
    };

    const saveStep = async (step, force = false) => {
      if (!isMounted) return false;
      while (savingRef.current[step] && isMounted) {
        await new Promise((resolve) => window.setTimeout(resolve, 25));
      }
      if (!isMounted) return false;
      if (!registrationIdRef.current) {
        setMessage(step, 'पंजीकरण विवरण लोड होने तक प्रतीक्षा करें।', true);
        return false;
      }
      const form = forms[step];
      const stepSection = step === 'step4'
        ? businessSection
        : sections[Number(step.slice(-1)) - 1];
      if (step === 'step2') {
        const { invalidField } = updateStep2AmountFields();
        if (invalidField) {
          setMessage(step, invalidField.validationMessage || 'कृपया आय और परियोजना राशि की निर्धारित सीमा जांचें।', true);
          return false;
        }
      }
      const changed = {};
      const overLimitField = Array.from(stepSection?.querySelectorAll(TEXT_FIELD_SELECTOR) || [])
        .find((field) => !field.disabled && field.offsetParent !== null && countWords(field.value) > MAX_TEXT_FIELD_WORDS);
      if (overLimitField) {
        setWordLimitValidity(overLimitField);
        setMessage(step, `प्रत्येक टेक्स्ट फ़ील्ड में अधिकतम ${MAX_TEXT_FIELD_WORDS} शब्द दर्ज करें।`, true);
        overLimitField.focus();
        return false;
      }
      if (step === 'step3') {
        const tooLarge = STEP_FIELDS.step3.map((name) => fieldFor(form, name))
          .find((field) => field?.type === 'file' && field.files?.[0] && field.files[0].size > 5 * 1024 * 1024);
        if (tooLarge) {
          setMessage(step, `${tooLarge.files[0].name}: फ़ाइल का आकार 5 MB से अधिक है।`, true);
          return false;
        }
      }
      STEP_FIELDS[step].forEach((name) => {
        const field = fieldFor(form, name);
        if (!field) return;
        if (step === 'step3' && field.type === 'file') {
          const file = field.files?.[0];
          if (file && file.name !== savedValuesRef.current[step][name]) changed[name] = file;
          return;
        }
        const current = getComparable(step, name, form);
        if (!isSame(current, savedValuesRef.current[step][name])) changed[name] = current;
      });

      // Step 4 is the final submission. Send all Step 4 values only when
      // the user explicitly presses the final submit button.
      if (step === 'step4' && force) {
        STEP_FIELDS.step4.forEach((name) => {
          const field = fieldFor(form, name);
          if (field) changed[name] = getComparable(step, name, form);
        });
      }

      if (!Object.keys(changed).length) {
        setMessage(step, 'सभी बदलाव सहेजे गए हैं।');
        return true;
      }

      savingRef.current[step] = true;
      const uploadingDocuments = step === 'step3'
        && Object.keys(changed).some((name) => fieldFor(form, name)?.type === 'file');
      setMessage(step, uploadingDocuments ? 'दस्तावेज अपलोड किए जा रहे हैं…' : 'बदलाव सहेजे जा रहे हैं…');
      try {
        let body;
        if (step === 'step3') {
          body = new FormData();
          body.append('registration_id', String(registrationIdRef.current));
          body.append('registration', String(registrationIdRef.current));
          Object.entries(changed).forEach(([name, value]) => {
            const apiName = toApiFieldName(name);
            if (fieldFor(form, name)?.type === 'file') body.append(apiName, value, value.name);
            else body.append(apiName, value === null ? '' : String(value));
          });
        } else {
          const bankDetailsChanged = step === 'step4'
            && STEP4_BANK_DETAIL_FIELDS.some((name) => Object.prototype.hasOwnProperty.call(changed, name));
          body = {
            registration_id: registrationIdRef.current,
            registration: registrationIdRef.current,
            ...Object.fromEntries(Object.entries(changed)
              .filter(([name]) => !STEP4_BANK_DETAIL_FIELDS.includes(name))
              .map(([name, value]) => [toApiFieldName(name), value])),
            ...(bankDetailsChanged
              ? { bank_details: STEP4_BANK_DETAIL_FIELDS.map((name) => changed[name] ?? getValue(form, name)) }
              : {}),
          };
        }
        let response = await requestApplicationApi(`application/${step}/`, 'PUT', body);
        if (step === 'step3' && uploadingDocuments) {
          const putRecord = loadRecord(step, response);
          const uploadedFileNames = Object.keys(changed).filter((name) => fieldFor(form, name)?.type === 'file');
          const unconfirmedByPut = uploadedFileNames.filter((name) => !getRecordValue(putRecord, name));
          let getRecord = {};
          if (unconfirmedByPut.length) {
            response = await requestApplicationApi('application/step3/', 'GET');
            getRecord = loadRecord(step, response);
          }
          const unconfirmedUploads = uploadedFileNames.filter((name) =>
            !getRecordValue(putRecord, name) && !getRecordValue(getRecord, name)
          );
          if (unconfirmedUploads.length) {
            throw new Error(`API ने इन दस्तावेज़ों के upload की पुष्टि नहीं की: ${unconfirmedUploads.join(', ')}`);
          }
          ['photo', 'domicileProof', 'birthProof', 'categoryProof', 'incomeProof', 'pensionProof', 'noDoubleBenefitProof', 'bankPassbookFile']
            .forEach((name) => showExistingFile(form, name, getRecordValue(putRecord, name) || getRecordValue(getRecord, name)));
        } else if (step === 'step3') {
          const record = loadRecord(step, response);
          ['photo', 'domicileProof', 'birthProof', 'categoryProof', 'incomeProof', 'pensionProof', 'noDoubleBenefitProof', 'bankPassbookFile']
            .forEach((name) => showExistingFile(form, name, getRecordValue(record, name)));
        }
        updateStepCompletion(step, loadRecord(step, response));
        updateProcessLinks();
        Object.entries(changed).forEach(([name, value]) => updateSavedValue(step, name, value));
        setMessage(step, uploadingDocuments
          ? 'दस्तावेज सफलतापूर्वक अपलोड हुए।'
          : step === 'step4' ? 'आवेदन सफलतापूर्वक जमा हो गया।' : 'बदलाव सफलतापूर्वक सहेजे गए।');
        if (step === 'step3') {
          Object.entries(changed).forEach(([name, value]) => {
            if (value instanceof File) {
              const input = fieldFor(form, name);
              if (input) input.required = false;
            }
          });
        }
      } catch (error) {
        console.error(error);
        setMessage(step, error.message || 'बदलाव सहेजे नहीं जा सके।', true);
        return false;
      } finally {
        savingRef.current[step] = false;
        const hasMore = step !== 'step4' && STEP_FIELDS[step].some((name) => {
          const field = fieldFor(form, name);
          if (!field) return false;
          if (step === 'step3' && field.type === 'file') return false;
          return !isSame(getComparable(step, name, form), savedValuesRef.current[step][name]);
        });
        if (hasMore && isMounted) scheduleSave(step);
      }
      return true;
    };

    const scheduleSave = (step) => {
      if (!registrationIdRef.current) return;
      window.clearTimeout(timersRef.current[step]);
      setMessage(step, 'बदलाव सहेजे जा रहे हैं…');
      timersRef.current[step] = window.setTimeout(() => saveStep(step), step === 'step3' ? 250 : 700);
    };

    const isStepComplete = (index) => {
      const step = ['step1', 'step2', 'step3', 'step4'][index];
      return step ? stepCompletionRef.current[step] : false;
    };
    const updateProcessLinks = () => {
      document.querySelectorAll('.registration-process-top a').forEach((link, index) => {
        link.classList.toggle('is-complete', isStepComplete(index));
      });
    };
    const getResumeStep = () => {
      const firstIncompleteStep = ['step1', 'step2', 'step3', 'step4']
        .findIndex((step) => !stepCompletionRef.current[step]);
      return firstIncompleteStep === -1 ? 3 : firstIncompleteStep;
    };
    const showStepSuccessAlert = (step) => {
      const message = step === 'step3'
        ? 'दस्तावेज एवं घोषणा सफलतापूर्वक जमा हुए।'
        : `चरण ${step.slice(-1)} सफलतापूर्वक जमा हुआ।`;
      window.alert(message);
    };
    const showStep = (index) => {
      currentStep = Math.max(0, Math.min(3, index));
      sections.forEach((section, i) => { section.classList.toggle('is-visible', i === currentStep); section.hidden = i !== currentStep; });
      if (businessForm) { businessForm.hidden = currentStep !== 3; businessForm.style.display = currentStep === 3 ? '' : 'none'; }
      const activeLink = document.querySelectorAll('.registration-process-top a');
      activeLink.forEach((link, i) => {
        link.classList.toggle('is-active', i === currentStep);
        if (i === currentStep) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
      });
      updateProcessLinks();
      const target = currentStep === 3 ? businessForm : sections[currentStep];
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const addStepControls = () => {
      sections.forEach((section, index) => {
        if (section.querySelector('[data-step-controls]')) return;
        const controls = document.createElement('div');
        controls.dataset.stepControls = 'true';
        controls.className = 'registration-form-actions';
        if (index > 0) {
          const back = document.createElement('button');
          back.type = 'button';
          back.className = 'registration-reset';
          back.textContent = 'पिछला चरण';
          back.addEventListener('click', () => showStep(index - 1));
          controls.appendChild(back);
        }
        const next = document.createElement('button');
        next.type = 'button'; next.className = 'registration-submit';
        next.textContent = 'सहेजें और आगे बढ़ें';
        next.addEventListener('click', async () => {
          section.dataset.validationAttempted = 'true';
          const invalid = validateRequiredFields(section);
          if (invalid) { invalid.focus(); return; }
          const step = index === 0 ? 'step1' : index === 1 ? 'step2' : 'step3';
          window.clearTimeout(timersRef.current[step]);
          const saved = await saveStep(step);
          if (saved) {
            showStepSuccessAlert(step);
            showStep(index + 1);
          }
        });
        controls.appendChild(next);
        section.appendChild(controls);
      });
      if (businessSection && !businessSection.querySelector('[data-business-back]')) {
        const back = document.createElement('button');
        back.type = 'button';
        back.className = 'registration-reset';
        back.dataset.businessBack = 'true';
        back.textContent = 'दस्तावेज चरण पर वापस जाएँ';
        back.addEventListener('click', () => showStep(2));
        businessSection.appendChild(back);
      }
    };

    const step1Handler = (event) => {
      const name = event.target?.name;
      if (name === 'villageWard') {
        setValue(businessForm, 'businessLocality', getValue(mainForm, 'villageWard'));
      }
      if (name === 'familyIncome' && Number(event.target.value) > MAX_FAMILY_INCOME) {
        event.target.value = String(MAX_FAMILY_INCOME);
      }
      if (name === 'applicationProjectCost' && Number(event.target.value) > MAX_PROJECT_COST) {
        event.target.value = String(MAX_PROJECT_COST);
      }
      if (name === 'applicationProjectCost') updateStep2AmountFields(true);
      if (name === 'applicationSupportAmount') updateStep2AmountFields();
      refreshConditionalFields();
      const section = event.target?.closest('[data-form-step]');
      if (section?.dataset.validationAttempted) validateRequiredFields(section);
      updateProcessLinks();
      if (STEP_FIELDS.step1.includes(name)) scheduleSave('step1');
      if (STEP_FIELDS.step2.includes(name)) scheduleSave('step2');
      if (STEP_FIELDS.step3.includes(name)) {
        const field = fieldFor(mainForm, name);
        if (field?.type === 'file') {
          if (event.type === 'change') {
            window.clearTimeout(timersRef.current.step3);
            saveStep('step3');
          }
        } else {
          scheduleSave('step3');
        }
      }
    };
    const step4Handler = (event) => {
      const name = event.target?.name;
      refreshConditionalFields();
      if (businessSection?.dataset.validationAttempted) validateRequiredFields(businessSection);
      updateProcessLinks();
      if (name === 'businessDistrict' && event.type === 'change') {
        setValue(businessForm, 'businessBlock', '');
        savedValuesRef.current.step4.businessBlock = '';
        setMessage('step4', '');
        loadBusinessProjects(event.target.value);
        return;
      }
      if (STEP_FIELDS.step4.includes(name)) {
        if (name.startsWith('materialCost')) {
          const total = ['materialCost1', 'materialCost2', 'materialCost3', 'materialCost4', 'otherMaterialCost']
            .reduce((sum, fieldName) => sum + (Number(getValue(businessForm, fieldName)) || 0), 0);
          const output = businessForm?.querySelector('[data-material-total]');
          if (output) output.textContent = total.toLocaleString('en-IN');
        }
      }
    };
    const wordLimitHandler = (event) => setWordLimitValidity(event.target);
    const processLinks = document.querySelectorAll('.registration-process-top a');
    const linkHandlers = [];
    processLinks.forEach((link, index) => {
      const handler = (event) => {
        event.preventDefault();
        if (index >= 2) {
          const certificateDate = fieldFor(mainForm, 'certificateIssueDate');
          if (certificateDate && !certificateDate.checkValidity()) {
            showStep(1);
            sections[1].dataset.validationAttempted = 'true';
            validateRequiredFields(sections[1]);
            certificateDate.focus();
            return;
          }
        }
        showStep(index);
      };
      link.addEventListener('click', handler); linkHandlers.push([link, handler]);
    });
    const lockApplicationSteps = () => {
      setIsFinalSubmitted(true);
      [mainForm, businessForm].forEach((form) => {
        form?.querySelectorAll('input, select, textarea, button').forEach((field) => {
          field.disabled = !EDITABLE_AFTER_FINAL_SUBMIT.includes(field.name);
        });
      });
    };
    const submitMain = async (event) => {
      event.preventDefault();
      const section = sections[currentStep];
      if (section) {
        section.dataset.validationAttempted = 'true';
        const invalid = validateRequiredFields(section);
        if (invalid) { invalid.focus(); return; }
      }
      const step = currentStep === 0 ? 'step1' : currentStep === 1 ? 'step2' : 'step3';
      window.clearTimeout(timersRef.current[step]);
      if (await saveStep(step)) showStepSuccessAlert(step);
    };
    const submitBusiness = async (event) => {
      event.preventDefault();
      if (businessSection) {
        businessSection.dataset.validationAttempted = 'true';
        const invalid = validateRequiredFields(businessSection);
        if (invalid) { invalid.focus(); return; }
      }
      if (!getValue(businessForm, 'businessDistrict')) {
        setMessage('step4', 'कृपया उपलब्ध जनपदों में से एक जनपद चुनें।', true);
        return;
      }
      if (!getValue(businessForm, 'businessBlock')) {
        setMessage('step4', 'कृपया जनपद के लिए विकासखण्ड चुनें।', true);
        return;
      }
      const step2Cost = getValue(mainForm, 'applicationProjectCost');
      const step2Support = getValue(mainForm, 'applicationSupportAmount');
      const { invalidField } = updateStep2AmountFields();
      if (!step2Cost || step2Support === '' || invalidField) {
        setMessage('step2', 'चरण 2 में परियोजना लागत और उसकी सीमा के भीतर सहयोग राशि भरें।', true);
        showStep(1);
        (invalidField || fieldFor(mainForm, step2Cost ? 'applicationSupportAmount' : 'applicationProjectCost'))?.focus();
        return;
      }
      window.clearTimeout(timersRef.current.step2);
      const step2Saved = await saveStep('step2');
      if (!step2Saved) {
        setMessage('step2', 'चरण 2 की राशि सहेजी नहीं जा सकी। कृपया फिर से प्रयास करें।', true);
        showStep(1);
        return;
      }
      if (!previewConfirmedRef.current) {
        setPreviewConfirmed(false);
        setIsPreviewOpen(true);
        return;
      }
      previewConfirmedRef.current = false;
      setIsPreviewOpen(false);
      setPreviewConfirmed(false);
      if (await saveStep('step4', true)) {
        showStepSuccessAlert('step4');
        if (stepCompletionRef.current.step4) lockApplicationSteps();
      }
    };

    mainForm?.addEventListener('input', wordLimitHandler);
    mainForm?.addEventListener('change', wordLimitHandler);
    businessForm?.addEventListener('input', wordLimitHandler);
    businessForm?.addEventListener('change', wordLimitHandler);
    mainForm?.addEventListener('input', step1Handler);
    mainForm?.addEventListener('change', step1Handler);
    businessForm?.addEventListener('input', step4Handler);
    businessForm?.addEventListener('change', step4Handler);
    mainForm?.addEventListener('submit', submitMain);
    businessForm?.addEventListener('submit', submitBusiness);

    const loadApplication = async () => {
      const businessDistrictField = fieldFor(businessForm, 'businessDistrict');
      if (businessDistrictField) businessDistrictField.disabled = true;
      try {
        const registrationResponse = await requestApplicationApi('my-registration/', 'GET');
        if (!isMounted) return;
        const registration = Array.isArray(registrationResponse)
          ? registrationResponse[0]
          : (registrationResponse?.data
              ? (Array.isArray(registrationResponse.data) ? registrationResponse.data[0] : registrationResponse.data)
              : registrationResponse);
        if (!registration) {
          setRegistrationMessage('कोई पंजीकरण विवरण नहीं मिला।');
          return;
        }
        const district = typeof registration.district === 'string' ? registration.district : '';
        const districtLabel = district
          ? DISTRICT_LABELS[district.trim().toLowerCase()] || district
          : '';
        const masked = typeof registration.adhar_no === 'string' && /^\d{12}$/.test(registration.adhar_no.trim())
          ? `XXXXXXXX${registration.adhar_no.trim().slice(-4)}` : registration.adhar_no || '';
        setFieldValue(mainForm, 'fullName', registration.mahila_name || '');
        setFieldValue(mainForm, 'mobile', registration.mobile || '');
        setFieldValue(mainForm, 'email', registration.email || '');
        setFieldValue(mainForm, 'district', districtLabel);
        if (registration.adhar_no && /^\d{12}$/.test(registration.adhar_no.trim())) setFieldValue(mainForm, 'aadhaar', registration.adhar_no.trim());
        else setMaskedAadhaar(masked);
        setFieldValue(businessForm, 'businessApplicantName', registration.mahila_name || '');
        registrationIdRef.current = registration.id;

        const endpoints = ['step1', 'step2', 'step3', 'step4'];
        const results = await Promise.allSettled(endpoints.map(loadStep));
        if (!isMounted) return;
        const failedSteps = [];
        results.forEach((result, index) => {
          if (result.status === 'rejected') {
            const step = endpoints[index];
            failedSteps.push(step);
            setMessage(step, result.reason?.status === 404
              ? `Backend में ${step.toUpperCase()} API route अभी उपलब्ध नहीं है।`
              : (result.reason?.message || `${step.toUpperCase()} विवरण लोड नहीं हो सके।`), true);
          }
        });
        setValue(mainForm, 'declarantName', getValue(mainForm, 'fullName'));
        setValue(businessForm, 'businessLocality', getValue(mainForm, 'villageWard'));
        await loadBusinessDistricts(district, savedValuesRef.current.step4.businessBlock);
        refreshConditionalFields();
        showStep(getResumeStep());
        if (isStepComplete(3)) lockApplicationSteps();
        setRegistrationError(failedSteps.length > 0);
        setRegistrationMessage(failedSteps.length
          ? `${failedSteps.map((step) => step.toUpperCase()).join(', ')} का डेटा लोड नहीं हो सका।`
          : 'पंजीकरण विवरण सफलतापूर्वक लोड हुआ।');
      } catch (error) {
        console.error(error);
        if (!isMounted) return;
        setRegistrationError(true);
        setRegistrationMessage(error.message || 'पंजीकरण विवरण लोड नहीं हो सका।');
      }
    };

    addStepControls();
    showStep(0);
    loadApplication();
    return () => {
      isMounted = false;
      Object.values(timersRef.current).forEach((timer) => window.clearTimeout(timer));
      mainForm?.removeEventListener('input', step1Handler);
      mainForm?.removeEventListener('change', step1Handler);
      mainForm?.removeEventListener('input', wordLimitHandler);
      mainForm?.removeEventListener('change', wordLimitHandler);
      businessForm?.removeEventListener('input', wordLimitHandler);
      businessForm?.removeEventListener('change', wordLimitHandler);
      businessForm?.removeEventListener('input', step4Handler);
      businessForm?.removeEventListener('change', step4Handler);
      mainForm?.removeEventListener('submit', submitMain);
      businessForm?.removeEventListener('submit', submitBusiness);
      linkHandlers.forEach(([link, handler]) => link.removeEventListener('click', handler));
    };
  }, []);

  const setFieldValue = (form, name, value) => {
    const field = form?.elements.namedItem(name);
    if (field && value !== null && value !== undefined && !(field instanceof RadioNodeList)) {
      field.value = String(value);
      setWordLimitValidity(field);
    }
  };

  const buildPreviewSections = () => {
    const mainForm = applicationFormRef.current;
    const businessForm = businessFormRef.current;
    const groups = [
      { title: 'व्यक्तिगत जानकारी', container: mainForm?.querySelector('[data-form-step="0"]') },
      { title: 'पात्रता, आय, व्यवसाय एवं परियोजना', container: mainForm?.querySelector('[data-form-step="1"]') },
      { title: 'दस्तावेज एवं घोषणा', container: mainForm?.querySelector('[data-form-step="2"]') },
      { title: 'व्यवसाय विवरण सम्बन्धी प्रपत्र', container: businessForm?.querySelector('.business-details-section') },
    ];

    return groups.map(({ title, container }) => {
      const rows = [];
      const handledRadioGroups = new Set();
      const fields = Array.from(container?.querySelectorAll('input[name], select[name], textarea[name]') || []);

      fields.forEach((field) => {
        if (field.type === 'hidden' || ['button', 'submit', 'reset'].includes(field.type)) return;
        if (title === 'व्यक्तिगत जानकारी' && ['fullName', 'mobile', 'district'].includes(field.name)) return;
        let value = '';
        let label = field.getAttribute('aria-label')
          || field.closest('.field')?.querySelector('span')?.textContent
          || field.closest('label')?.textContent
          || field.name.replace(/([A-Z])/g, ' $1');

        if (field.type === 'radio') {
          if (handledRadioGroups.has(field.name)) return;
          handledRadioGroups.add(field.name);
          const selected = fields.find((control) => control.type === 'radio' && control.name === field.name && control.checked);
          if (!selected) return;
          label = field.closest('fieldset')?.querySelector('legend')?.textContent || label;
          value = selected.closest('label')?.querySelector('span')?.textContent || selected.value;
        } else if (field.type === 'checkbox') {
          if (!field.checked) return;
          value = field.closest('label')?.textContent || field.value;
        } else if (field.type === 'file') {
          const existingFile = Array.from(field.parentElement?.querySelectorAll('[data-existing-file]') || [])
            .find((link) => link.dataset.existingFile === field.name);
          const selectedFile = field.files?.[0];
          const existingPath = existingFile?.getAttribute('href') || '';
          value = selectedFile?.name || (existingPath ? getApplicationFileName(existingPath) : existingFile ? 'पहले से अपलोड है' : '');
          label = String(label).replace(/\s+/g, ' ').replace(/\s*\*\s*/g, ' ').trim();
          if (value) rows.push({ label, value, file: true, fileUrl: selectedFile ? '' : existingPath });
          return;
        } else if (field.tagName === 'SELECT') {
          value = field.selectedOptions[0]?.textContent?.trim() || '';
        } else {
          value = String(field.value ?? '').trim();
        }

        label = String(label).replace(/\s+/g, ' ').replace(/\s*\*\s*/g, ' ').trim();
        value = String(value).replace(/\s+/g, ' ').trim();
        if (value) rows.push({ label, value });
      });

      return { title, rows };
    });
  };

  const getCandidatePhoto = () => {
    const photoPath = finalizedPreview?.application_step_3?.photo;
    if (isFinalSubmitted) {
      return { path: photoPath || '', url: photoPath ? resolveApplicationFileUrl(photoPath) : '' };
    }

    const photoInput = applicationFormRef.current?.elements.namedItem('photo');
    const existingFile = photoInput?.parentElement?.querySelector('[data-existing-file="photo"]');
    if (photoInput?.files?.[0]) {
      return {
        path: photoInput.files[0].name,
        url: localPhotoPreviewUrl,
      };
    }
    const existingPath = existingFile?.getAttribute('href') || '';
    return { path: existingPath, url: existingPath ? resolveApplicationFileUrl(existingPath) : '' };
  };

  const renderPreviewRowValue = (row) => {
    if (row.file) {
      const filePath = row.fileUrl || row.value;
      const fileName = getApplicationFileName(filePath);
      const hasPath = Boolean(row.fileUrl) || /[\\/]/.test(String(filePath || ''));
      const url = hasPath ? resolveApplicationFileUrl(filePath) : '';
      if (!url) return fileName || row.value;
      return (
        <div className="application-preview-file">
          {isPreviewImage(filePath) ? (
            <>
              <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${row.label}`}>
                <img
                  src={url}
                  alt={fileName || row.label}
                  onError={(event) => { event.currentTarget.style.display = 'none'; }}
                />
              </a>
              <span>{fileName}</span>
            </>
          ) : <a href={url} target="_blank" rel="noopener noreferrer">{fileName}</a>}
        </div>
      );
    }
    return previewValue(row.value);
  };

  const getCurrentFormValue = (name) => {
    const field = applicationFormRef.current?.elements.namedItem(name);
    return field instanceof RadioNodeList ? field.value : field?.value || '';
  };
  const candidatePhoto = getCandidatePhoto();
  const previewName = finalizedPreview?.mahila_name || getCurrentFormValue('fullName') || 'आवेदक का नाम';
  const previewMobile = finalizedPreview?.mobile || getCurrentFormValue('mobile');
  const previewDistrict = finalizedPreview?.district || getCurrentFormValue('district');
  const previewRegistrationId = finalizedPreview?.id || registrationIdRef.current;
  const previewUniqueId = finalizedPreview?.user?.unique_id;
  const previewScheme = finalizedPreview?.scheme_name || 'मुख्यमंत्री एकल महिला स्वरोजगार योजना';

  return (
    <div className="registration-page user-dashboard-page">
       <ContactAccessibilityBar /> <UserHeader />
  <div className="user-dashboard-shell">
    <UserLeftNav />
    <main className="user-dashboard-main" id="main-content">
  <section className="application-section registration-application">
    <div className="registration-container application-layout registration-layout">
      <div className="registration-content">
        <div className="registration-process-card registration-process-top">
          <h2>मुख्यमंत्री एकल महिला स्वरोजगार योजना आवेदन

</h2>
          <a href="#step-title-1"><span><i className="fa-solid fa-user" aria-hidden="true"></i></span><b>व्यक्तिगत<br />जानकारी</b></a>
          <a href="#step-title-2"><span><i className="fa-solid fa-briefcase" aria-hidden="true"></i></span><b>पात्रता, आय,<br />व्यवसाय एवं परियोजना</b></a>
          <a href="#step-title-3"><span><i className="fa-solid fa-file-upload" aria-hidden="true"></i></span><b>दस्तावेज<br />एवं घोषणा</b></a>
          <a href="#business-details-title" data-process-business=""><span><i className="fa-solid fa-store" aria-hidden="true"></i></span><b>व्यवसाय विवरण<br />सम्बन्धी प्रपत्र</b></a>
        </div>
        {isFinalSubmitted && (
          <div className="application-finalized-message" role="status">
            <p>आपका आवेदन अंतिम रूप से जमा हो गया है।</p>
            <button type="button" className="registration-submit" onClick={openPreview}>
              आवेदन का पूर्वावलोकन देखें
            </button>
          </div>
        )}
        <form className="application-card registration-form" id="application-form" data-react-managed noValidate ref={applicationFormRef}>
          <div className="form-topline">
            <div className="application-preview-identity-badges">
              <p className="section-kicker">मुख्यमंत्री एकल महिला स्वरोजगार योजना</p>
              <h2>आवेदक का विवरण</h2>
            </div>
            <span className="required-note"><b aria-hidden="true">*</b> अनिवार्य जानकारी</span>
          </div>
          <section className="form-step is-visible" data-form-step="0" aria-labelledby="step-title-1">
            <div className="form-step-heading">
              <span aria-hidden="true">01</span>
              <h3 id="step-title-1">व्यक्तिगत जानकारी</h3>
              <p>आवेदक की पहचान और स्थायी पते का विवरण।</p>
              <p className="form-hint" role={registrationError ? 'alert' : 'status'}>{registrationMessage}</p>
               <p className="form-hint" role={step1SaveError ? 'alert' : 'status'}>{step1SaveMessage}</p>
            </div>
            <div className="fields-grid"> <label className="field"><span>महिला का नाम <b>*</b></span><input name="fullName" type="text" autoComplete="name" required readOnly placeholder="प्रमाण-पत्र के अनुसार नाम" /></label> <label className="field"><span>पिता / पति का नाम <b>*</b></span><input name="guardianName" type="text" required placeholder="पिता या पति का पूरा नाम" /></label> <label className="field"><span>माता का नाम <b>*</b></span><input name="motherName" type="text" required placeholder="माता का पूरा नाम" /></label> <label className="field"><span>ग्राम / वार्ड का नाम <b>*</b></span><input name="villageWard" type="text" autoComplete="address-level3" required placeholder="गांव या वार्ड का नाम" /></label> <label className="field"><span>बाल विकास परियोजना का नाम <b>*</b></span><input name="developmentProject" type="text" required placeholder="परियोजना का नाम" /></label> <label className="field"><span>जनपद का नाम <b>*</b></span><select name="district" required disabled><option value="">जनपद चुनें</option><option>अल्मोड़ा</option><option>बागेश्वर</option><option>चमोली</option><option>चम्पावत</option><option>देहरादून</option><option>हरिद्वार</option><option>नैनीताल</option><option>पौड़ी गढ़वाल</option><option>पिथौरागढ़</option><option>रुद्रप्रयाग</option><option>टिहरी गढ़वाल</option><option>ऊधम सिंह नगर</option><option>उत्तरकाशी</option></select></label> <label className="field"><span>आधार कार्ड संख्या <b>*</b></span><input name="aadhaar" type="text" readOnly inputMode="numeric" autoComplete="off" pattern="[0-9]{12}" maxLength="12" required placeholder="12 अंकों की संख्या" aria-describedby="aadhaar-hint" /><small id="aadhaar-hint">केवल 12 अंकों की संख्या दर्ज करें।{maskedAadhaar ? ` पंजीकृत आधार: ${maskedAadhaar}` : ''}</small></label> <label className="field"><span>मोबाइल नम्बर <b>*</b></span><input name="mobile" type="tel" readOnly inputMode="numeric" autoComplete="tel" pattern="[6-9][0-9]{9}" maxLength="10" required placeholder="10 अंकों का मोबाइल नम्बर" /></label> <label className="field"><span>ईमेल</span><input name="email" type="email" autoComplete="email" readOnly /></label> <label className="field"><span>जन्म तिथि (प्रमाण की प्रति संलग्न करें) <b>*</b></span><input name="birthDate" type="date" required /></label> </div>
          </section>
          <section className="form-step" data-form-step="1" aria-labelledby="step-title-2">
            <div className="form-step-heading">
              <span aria-hidden="true">02</span>
              <h3 id="step-title-2">पात्रता, आय, व्यवसाय एवं परियोजना</h3>
              <p>श्रेणी, आय, व्यवसाय चुनें और परियोजना लागत व अंशदान की जानकारी दें।</p><p className="form-hint" role={stepMessages.step2?.error ? 'alert' : 'status'}>{stepMessages.step2?.message || 'जानकारी स्वतः सहेजी जाएगी।'}</p>
            </div>
            <fieldset className="choice-fieldset">
              <legend>वर्ग / श्रेणी <b>*</b></legend>
              <p>एकल (निराश्रित) महिला, विधवा, परित्यक्ता, तलाकशुदा, किन्नर, अपराध एवं एसिड हमले से पीड़ित एकल (निराश्रित) महिलाओं व जिन महिलाओं के बच्चे अवयस्क / अविवाहित पुत्री हो, जो अकेले ही अपनी व अवयस्क बच्चों के पालन पोषण की जिम्मेदारी वहन कर रही हो व आर्थिक रूप से कमजोर हो। इसमें जिस वर्ग में हो, उसका उल्लेख करें।</p>
              <div className="category-options"> <label><input type="radio" name="category" value="एकल (निराश्रित) महिला" required /><span>एकल (निराश्रित) महिला</span></label> <label><input type="radio" name="category" value="विधवा" /><span>विधवा</span></label> <label><input type="radio" name="category" value="परित्यक्ता" /><span>परित्यक्ता</span></label> <label><input type="radio" name="category" value="तलाकशुदा" /><span>तलाकशुदा</span></label> <label><input type="radio" name="category" value="किन्नर" /><span>किन्नर</span></label> <label><input type="radio" name="category" value="अपराध एवं एसिड हमले से पीड़ित एकल (निराश्रित) महिलाओं" /><span>अपराध एवं एसिड हमले से पीड़ित एकल (निराश्रित) महिलाओं</span></label> <label><input type="radio" name="category" value="जिन महिलाओं के बच्चे अवयस्क / अविवाहित पुत्री हो, जो अकेले ही अपनी व अवयस्क बच्चों के पालन पोषण की जिम्मेदारी वहन कर रही हो व आर्थिक रूप से कमजोर हो" /><span>जिन महिलाओं के बच्चे अवयस्क / अविवाहित पुत्री हो, जो अकेले ही अपनी व अवयस्क बच्चों के पालन पोषण की जिम्मेदारी वहन कर रही हो व आर्थिक रूप से कमजोर हो</span></label> </div>
            </fieldset>
            <div className="fields-grid fields-grid-short">
              <label className="field"><span>पारिवारिक आय <b>*</b></span><input name="familyIncome" type="number" min="0" max="72000" step="1" inputMode="numeric" required placeholder="अधिकतम ₹72,000" aria-describedby="family-income-limit" /><small id="family-income-limit">अधिकतम ₹72,000 दर्ज करें।</small></label>
              <label className="field"><span>प्रमाण-पत्र जारी दिनांक <b>*</b></span><input name="certificateIssueDate" type="date" min={CERTIFICATE_ISSUE_DATE_MIN} max={CERTIFICATE_ISSUE_DATE_MAX} required /><small>प्रमाण-पत्र 01 जुलाई 2025 से 01 जुलाई 2026 के बीच जारी होना चाहिए।</small></label>
              <label className="field"><span>स्थायी निवास प्रमाण-पत्र संख्या <b>*</b></span><input name="permanentAddressProof" type="text" required placeholder="प्रमाण-पत्र संख्या दर्ज करें" /></label>
              <label className="field"><span>पेंशन का विवरण <small>(यदि लागू हो)</small></span><input name="pensionDetails" type="text" placeholder="जैसे: विधवा / दिव्यांग पेंशन" /></label>
            </div>
            <p className="form-hint">पारिवारिक आय और श्रेणी के प्रमाण-पत्र आवेदन के साथ संलग्न करें। पेंशन प्रमाण लागू होने पर साथ रखें। विज्ञप्ति के अनुसार आय प्रमाण-पत्र वैध होना चाहिए।</p>
            <div className="fields-grid"> <label className="field"><span>चयनित व्यवसाय का नाम <b>*</b></span> <select name="business" required> <option value="">चयन करें</option> <option>कृषि</option><option>बागवानी</option><option>पशुपालन</option><option>कुक्कुट पालन</option><option>भेड़ / बकरी पालन</option><option>मत्स्य पालन</option><option>उद्यान</option><option>फल एवं खाद्य प्रसंस्करण</option><option>ब्यूटी पार्लर</option><option>बुटीक</option><option>रिपेयरिंग / अल्टरेशन / टेलरिंग</option><option>सौंदर्य प्रसाधन</option><option>जनरल स्टोर</option><option>जलपान / टिफिन सर्विस</option><option>कैंटीन / कैटरिंग</option><option>इलेक्ट्रीशियन</option><option>प्लंबर</option><option>डाटा एंट्री कार्य</option><option>कम्प्यूटर हार्डवेयर रिपेयरिंग</option><option>टेली कॉलिंग</option><option>हिन्दी कॉल सेंटर</option><option>अन्य इसी प्रकार के निजी व्यवसाय</option> </select> </label> </div>
            <fieldset className="choice-fieldset compact-choice">
              <legend>चयनित व्यवसाय हेतु पूर्व में किसी अन्य विभाग से धनराशि प्राप्त हुई है या नहीं <b>*</b></legend>
              <div className="inline-options"><label><input type="radio" name="otherDepartmentFunds" value="हाँ" required /><span>हाँ</span></label><label><input type="radio" name="otherDepartmentFunds" value="नहीं" /><span>नहीं</span></label></div>
            </fieldset>
            <div className="fields-grid fields-grid-short conditional-fields" data-funds-details="" hidden> <label className="field"><span>विभाग का नाम</span><input name="otherDepartmentName" type="text" placeholder="विभाग का नाम" /></label> <label className="field"><span>प्राप्त राशि (₹)</span><input name="otherDepartmentAmount" type="number" min="0" inputMode="numeric" placeholder="रुपयों में" /></label> </div>
            <fieldset className="choice-fieldset declaration-choice">
              <legend>इस सम्बन्ध में दोहरा लाभ सम्बन्धी नोटरीकृत स्वघोषणा प्रमाण पत्र संलग्न है या नहीं <b>*</b></legend>
              <div className="inline-options"><label><input type="radio" name="noDoubleBenefitDeclaration" value="हाँ" required /><span>हाँ</span></label><label><input type="radio" name="noDoubleBenefitDeclaration" value="नहीं" /><span>नहीं</span></label></div>
            </fieldset>
            <div className="fields-grid fields-grid-short"> <label className="field"><span>चयनित व्यवसाय से सम्बन्धित प्रशिक्षण / अनुभव प्राप्त है या नहीं <b>*</b></span><select name="experience" required><option value="">चयन करें</option><option value="हाँ">हाँ</option><option value="नहीं">नहीं</option></select></label> </div>
            <div className="fields-grid fields-grid-short application-cost-fields"> <label className="field"><span>योजना की प्रस्तावित कुल लागत / धनराशि रु० (अधिकतम ₹2 लाख) <b>*</b></span><input name="applicationProjectCost" type="number" min="1" max="200000" step="1" inputMode="numeric" required placeholder="अधिकतम ₹2,00,000" aria-describedby="project-cost-limit" /><small id="project-cost-limit">अधिकतम ₹2,00,000 दर्ज करें।</small></label> <label className="field"><span>योजना के तहत सहयोग धनराशि की मांग (अधिकतम 75% / ₹1.50 लाख) <b>*</b></span><input name="applicationSupportAmount" type="number" min="0" max="150000" step="1" inputMode="numeric" required placeholder="75% तक; राशि घटाई जा सकती है" /></label> <label className="field"><span>लाभार्थी द्वारा देय 25% का माध्यम (लोन अथवा निजी स्रोतों से) <b>*</b></span><select name="applicationContributionSource" required><option value="">चयन करें</option><option>लोन</option><option>निजी स्रोतों से</option></select></label> </div>
          </section>
          <section className="form-step" data-form-step="2" aria-labelledby="step-title-3">
            <div className="form-step-heading">
              <span aria-hidden="true">03</span>
              <h3 id="step-title-3">दस्तावेज एवं घोषणा</h3>
              <p>प्रमाण-पत्रों की साफ और पढ़ने योग्य प्रतियां अपलोड करें।</p><p className="form-hint" role={stepMessages.step3?.error ? 'alert' : 'status'}>{stepMessages.step3?.message || 'दस्तावेज चुनते ही अपलोड होंगे।'}</p>
            </div>
            <div className="fields-grid"> <label className="field upload-field"><span>स्वप्रमाणित फोटो <b>*</b></span><input name="photo" type="file" accept=".jpg,.jpeg,.png,.pdf" required data-file-name="" /><small data-file-label="">JPG, PNG या PDF · अधिकतम 5 MB</small></label> <label className="field upload-field"><span>स्थायी / मूल निवास प्रमाण पत्र (प्रति संलग्न करें) <b>*</b></span><input name="domicileProof" type="file" accept=".pdf,.jpg,.jpeg,.png" required data-file-name="" /><small data-file-label="">PDF, JPG या PNG · अधिकतम 5 MB</small></label> <label className="field upload-field"><span>जन्म तिथि (प्रमाण की प्रति संलग्न करें) <b>*</b></span><input name="birthProof" type="file" accept=".pdf,.jpg,.jpeg,.png" required data-file-name="" /><small data-file-label="">PDF, JPG या PNG · अधिकतम 5 MB</small></label> <label className="field upload-field"><span>वर्ग / श्रेणी (सम्बन्धित प्रमाण की प्रति संलग्न करें) <b>*</b></span><input name="categoryProof" type="file" accept=".pdf,.jpg,.jpeg,.png" required data-file-name="" /><small data-file-label="">PDF, JPG या PNG · अधिकतम 5 MB</small></label> <label className="field upload-field"><span>पारिवारिक आय (प्रति संलग्न करें) <b>*</b></span><input name="incomeProof" type="file" accept=".pdf,.jpg,.jpeg,.png" required data-file-name="" /><small data-file-label="">PDF, JPG या PNG · अधिकतम 5 MB</small></label> <label className="field upload-field" data-conditional-upload="pensionDetails" hidden><span>पेंशन प्रमाण (विधवा, परित्यक्ता, दिव्यांग आदि) <small>(विवरण भरने पर अनिवार्य)</small></span><input name="pensionProof" type="file" accept=".pdf,.jpg,.jpeg,.png" data-file-name="" /><small data-file-label="">PDF, JPG या PNG · अधिकतम 5 MB</small></label> <label className="field upload-field" data-conditional-upload="noDoubleBenefitDeclaration" hidden><span>दोहरा लाभ सम्बन्धी नोटरीकृत स्वघोषणा प्रमाण पत्र <small>(ऊपर हाँ चुनने पर अनिवार्य)</small></span><input name="noDoubleBenefitProof" type="file" accept=".pdf,.jpg,.jpeg,.png" data-file-name="" /><small data-file-label="">PDF, JPG या PNG · अधिकतम 5 MB</small></label> <label className="field upload-field"><span>बैंक पासबुक / वेतन विवरण <b>*</b></span><input name="bankPassbookFile" type="file" accept=".pdf,.jpg,.jpeg,.png" required data-file-name="" /><small data-file-label="">PDF, JPG या PNG · अधिकतम 5 MB</small></label> </div>
            <div className="applicant-declaration">
              <i className="fa-solid fa-check declaration-mark" aria-hidden="true"></i>
              <div>
                <strong>आवेदक की घोषणा</strong>
                <p>प्रमाणित किया जाता है कि मेरे द्वारा उपरोक्त में दी गई समस्त सूचना एवं संलग्न दस्तावेज सत्य और सही है। यदि उपरोक्त से सम्बन्धित जानकारी गलत पायी जाती है तो मेरा आवेदन निरस्त किया जा सकता है। जिसके लिये मैं स्वयं जिम्मेदार रहूँगी।</p>
              </div>
            </div>
            <div className="fields-grid fields-grid-short signature-fields"> <label className="field"><span>आवेदक का नाम <b>*</b></span><input name="declarantName" type="text" required disabled placeholder="चरण 1 से नाम आएगा" /></label> <label className="field"><span>महिला आवेदक के हस्ताक्षर <b>*</b></span><input name="signatureName" type="text" required placeholder="आवेदक के हस्ताक्षर" /></label> </div>
          </section>
          <div className="submission-message" data-submission-message="" role="status" hidden></div>
        </form>
        <form className="application-card registration-form business-details-form" id="business-details-form" data-react-managed noValidate ref={businessFormRef} hidden>
          <div className="business-form-header">
            <p className="section-kicker">मुख्यमंत्री एकल महिला स्वरोजगार योजना</p>
            <h2>पात्र महिला लाभार्थी के व्यवसाय विवरण सम्बन्धी प्रपत्र</h2>
          </div>
          <section className="business-details-section" aria-labelledby="business-details-title">
            <h3 id="business-details-title" className="visually-hidden">पात्र महिला लाभार्थी के व्यवसाय विवरण सम्बन्धी प्रपत्र</h3><p className="form-hint" role={stepMessages.step4?.error ? 'alert' : 'status'}>{stepMessages.step4?.message || 'व्यवसाय विवरण स्वतः सहेजा जाएगा।'}</p>
            <div className="fields-grid"> <label className="field"><span>महिला आवेदक का नाम</span><input name="businessApplicantName" type="text" readOnly data-applicant-name="" /></label> <label className="field"><span>व्यवसाय का नाम <b>*</b></span><input name="businessName" type="text" required /></label> </div>
            <fieldset className="choice-fieldset">
              <legend>व्यवसाय / रोजगार स्थल का पूर्ण पता <b>*</b></legend>
              <div className="fields-grid business-address-grid">
                <label className="field">
                  <span>जनपद <b>*</b></span>
                  <select name="businessDistrict" required disabled>
                    <option value="">जनपद लोड हो रहे हैं…</option>
                  </select>
                </label>
                <label className="field">
                  <span>विकासखण्ड / तहसील <b>*</b></span>
                  <select name="businessBlock" required disabled>
                    <option value="">पहले जनपद चुनें</option>
                  </select>
                </label>
                <label className="field">
                  <span>ग्राम / मोहल्ला / तोक <b>*</b></span>
                  <input name="businessLocality" type="text" required disabled placeholder="चरण 1 से ग्राम / वार्ड आएगा" />
                </label>
              </div>
            </fieldset>
            <fieldset className="choice-fieldset">
              <legend>दुकान / कार्यस्थल का विवरण <b>*</b></legend>
              <div className="inline-options"> <label><input type="radio" name="workplaceType" value="स्वयं का स्वामित्व" required /><span>स्वयं का स्वामित्व</span></label> <label><input type="radio" name="workplaceType" value="किराये का" /><span>किराये का</span></label> </div>
            </fieldset>
            <div className="fields-grid fields-grid-short conditional-fields" data-rent-details="" hidden> <label className="field"><span>यदि किराये पर, तो किराये की अनुमानित वार्षिक दर (₹) <b>*</b></span><input name="annualRent" type="number" min="0" step="1" inputMode="numeric" placeholder="वार्षिक किराया रुपयों में" /></label> </div>
            <h4>5. व्यवसाय / रोजगार हेतु कुल प्रस्तावित लागत का विवरण</h4>
            <div className="fields-grid fields-grid-short cost-fields">
              <label className="field"><span>व्यवसाय / रोजगार की कुल प्रस्तावित धनराशि रु० <b>*</b></span><input name="projectCost" type="number" min="1" max="200000" step="1" inputMode="numeric" required disabled placeholder="चरण 2 से राशि आएगी" /></label>
              <label className="field"><span>सहयोग धनराशि की मांग 75% (अधिकतम रु० 1.50 लाख) <b>*</b></span><input name="supportAmount" type="number" min="0" max="150000" step="1" inputMode="numeric" required disabled placeholder="चरण 2 से राशि आएगी" /></label>
              <label className="field"><span>लाभार्थी द्वारा देय 25% अंशदान (बैंक ऋण अथवा निजी स्रोतों से) <b>*</b></span><input name="contribution" type="number" min="0" step="1" inputMode="numeric" required placeholder="रुपयों में" /></label>
              <div className="contribution-note" data-contribution-note="">परियोजना लागत का कम-से-कम 25% लाभार्थी का योगदान होना चाहिए।</div>
            </div>
            <fieldset className="choice-fieldset">
              <legend>लाभार्थी द्वारा देय 25% अंशदान का स्रोत <b>*</b></legend>
              <div className="inline-options"> <label><input type="radio" name="contributionSource" value="बैंक ऋण" required /><span>बैंक ऋण</span></label> <label><input type="radio" name="contributionSource" value="निजी स्रोतों से" /><span>निजी स्रोतों से</span></label> </div>
            </fieldset>
            <div className="fields-grid fields-grid-short conditional-fields" data-bank-loan-details="" hidden> <label className="field"><span>बैंक ऋण (25%) लिये जाने की दशा में बैंक का विवरण <b>*</b></span><textarea name="bankLoanDetails" rows="3" placeholder="बैंक का नाम और ऋण का विवरण"></textarea></label> </div>
            <div className="fields-grid"> <label className="field"><span>प्रथम किश्त निर्गत किये जाने हेतु आवेदक महिला के आधार से लिंक बैंक खाते का पूर्ण विवरण <b>*</b></span><textarea name="linkedBankAccountDetails" rows="3" required placeholder="बैंक, शाखा, खाता संख्या और IFSC का विवरण"></textarea></label> <label className="field"><span>उक्त बैंक खाते में महिला लाभार्थी के 25% स्वयं के अंशदान अथवा बैंक ऋण का विवरण <b>*</b></span><textarea name="contributionAccountDetails" rows="3" required></textarea></label> </div>
            <h4>6. बैंक विवरण</h4>
            <div className="fields-grid fields-grid-short">
              <label className="field"><span>खाताधारक का नाम <b>*</b></span><input name="bankDetailAccountHolder" type="text" required placeholder="उदाहरण: Rahul Kumar" /></label>
              <label className="field"><span>बैंक का नाम <b>*</b></span><input name="bankDetailBankName" type="text" required placeholder="उदाहरण: State Bank of India" /></label>
              <label className="field"><span>शाखा का नाम <b>*</b></span><input name="bankDetailBranch" type="text" required placeholder="उदाहरण: Dehradun Main Branch" /></label>
              <label className="field"><span>IFSC कोड <b>*</b></span><input name="bankDetailIfsc" type="text" required maxLength="11" pattern="[A-Za-z]{4}0[A-Za-z0-9]{6}" placeholder="उदाहरण: SBIN0001234" /></label>
            </div>
            <div className="business-materials">
              <h4>7. परिसम्पत्ति एवं अन्य व्यावसायिक सामग्री का विवरण</h4>
              <div className="business-materials-table-wrap">
                <table className="business-materials-table">
                  <caption className="visually-hidden">परिसम्पत्ति एवं अन्य व्यावसायिक सामग्री का विवरण</caption>
                  <thead>
                    <tr>
                      <th scope="col">क्रसं</th>
                      <th scope="col">परिसम्पत्ति एवं अन्य व्यावसायिक सामग्री</th>
                      <th scope="col">कुल प्रस्तावित लागत (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">1</th>
                      <td><input type="text" name="materialDescription1" aria-label="परिसम्पत्ति एवं अन्य व्यावसायिक सामग्री 1" /></td>
                      <td><input type="number" min="0" step="1" inputMode="numeric" name="materialCost1" data-material-cost="" aria-label="कुल प्रस्तावित लागत, सामग्री 1" /></td>
                    </tr>
                    <tr>
                      <th scope="row">2</th>
                      <td><input type="text" name="materialDescription2" aria-label="परिसम्पत्ति एवं अन्य व्यावसायिक सामग्री 2" /></td>
                      <td><input type="number" min="0" step="1" inputMode="numeric" name="materialCost2" data-material-cost="" aria-label="कुल प्रस्तावित लागत, सामग्री 2" /></td>
                    </tr>
                    <tr>
                      <th scope="row">3</th>
                      <td><input type="text" name="materialDescription3" aria-label="परिसम्पत्ति एवं अन्य व्यावसायिक सामग्री 3" /></td>
                      <td><input type="number" min="0" step="1" inputMode="numeric" name="materialCost3" data-material-cost="" aria-label="कुल प्रस्तावित लागत, सामग्री 3" /></td>
                    </tr>
                    <tr>
                      <th scope="row">4</th>
                      <td><input type="text" name="materialDescription4" aria-label="परिसम्पत्ति एवं अन्य व्यावसायिक सामग्री 4" /></td>
                      <td><input type="number" min="0" step="1" inputMode="numeric" name="materialCost4" data-material-cost="" aria-label="कुल प्रस्तावित लागत, सामग्री 4" /></td>
                    </tr>
                    <tr>
                      <th scope="row">5</th>
                      <td><label className="visually-hidden" htmlFor="other-material">अन्य आवश्यक सामग्री</label><input id="other-material" type="text" name="otherMaterial" value="अन्य आवश्यक सामग्री" readOnly /></td>
                      <td><input type="number" min="0" step="1" inputMode="numeric" name="otherMaterialCost" data-material-cost="" aria-label="कुल प्रस्तावित लागत, अन्य आवश्यक सामग्री" /></td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <th scope="row" colSpan="2">कुल योग</th>
                      <td><output data-material-total="">0</output></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="form-hint">सामग्री का कुल योग, ऊपर दर्ज की गई प्रस्तावित कुल लागत से मिलाएँ।</p>
            </div>
          </section>
          <div className="registration-form-actions"><button className="registration-submit" type="submit"><i className="fa-solid fa-paper-plane" aria-hidden="true"></i> आवेदन जमा करें</button></div>
          <div className="submission-message" data-business-submission-message="" role="status" hidden></div>
        </form>
      </div>
      <aside className="application-sidebar registration-sidebar" id="form-help" hidden={isFinalSubmitted}>

        <div className="sidebar-card sidebar-card-tint">
          <p className="section-kicker">योजना की मुख्य जानकारी</p>
          <div className="sidebar-stat"><i className="fa-solid fa-indian-rupee-sign" aria-hidden="true"></i><strong>₹1.5 लाख</strong><span>तक मांगी गई सहायता</span></div>
          <div className="sidebar-stat"><i className="fa-solid fa-percent" aria-hidden="true"></i><strong>25%</strong><span>लाभार्थी का योगदान</span></div>
        </div>
        <a className="sidebar-back" href="/"><i className="fa-solid fa-arrow-left" aria-hidden="true"></i> योजना के मुखपृष्ठ पर जाएं</a>
      </aside>
    </div>
  </section>
</main>
  </div>
  <SiteFooter />
      {isPreviewOpen && (
        <div className="application-preview-backdrop">
          <section className="application-preview-modal" role="dialog" aria-modal="true" aria-labelledby="application-preview-title">
            <header className="application-preview-header">
              <div>
                <p className="section-kicker">अंतिम आवेदन</p>
                <h2 id="application-preview-title">आवेदन का पूर्वावलोकन</h2>
                <p>{isFinalSubmitted ? 'आपके आवेदन में दर्ज सभी विवरण।' : 'अंतिम जमा करने से पहले सभी विवरण जाँच लें।'}</p>
              </div>
              <button
                type="button"
                className="application-preview-close"
                aria-label="पूर्वावलोकन बंद करें"
                onClick={() => {
                  previewConfirmedRef.current = false;
                  setPreviewConfirmed(false);
                  setIsPreviewOpen(false);
                }}
              >×</button>
            </header>
            <div className="application-preview-sections">
              {isFinalSubmitted && finalizedPreviewLoading ? (
                <p className="application-preview-empty" role="status">जमा किए गए आवेदन का विवरण लोड हो रहा है…</p>
              ) : isFinalSubmitted && finalizedPreviewError ? (
                <p className="application-preview-empty" role="alert">{finalizedPreviewError}</p>
              ) : (
                <article className="application-preview-sheet">
                  <header className="application-preview-hero">
                    <div className="application-preview-photo">
                      {candidatePhoto.url && isPreviewImage(candidatePhoto.path) ? (
                        <a href={candidatePhoto.url} target="_blank" rel="noopener noreferrer" aria-label={`${previewName} की फोटो खोलें`}>
                          <img
                            src={candidatePhoto.url}
                            alt={`${previewName} की फोटो`}
                            onError={(event) => { event.currentTarget.style.display = 'none'; }}
                          />
                        </a>
                      ) : candidatePhoto.url ? (
                        <a href={candidatePhoto.url} target="_blank" rel="noopener noreferrer">
                          फोटो दस्तावेज़ देखें
                        </a>
                      ) : <span>आवेदक की फोटो</span>}
                    </div>
                    <div className="application-preview-identity">
                      <p className="section-kicker">आवेदन पत्र · पूर्वावलोकन</p>
                      <h3>{previewName}</h3>
                      <p>{previewScheme}</p>
                      {(previewMobile || previewDistrict) && (
                        <p>{[previewMobile, previewDistrict].filter(Boolean).join(' · ')}</p>
                      )}
                      <div>
                        {previewRegistrationId && (
                          <span className="application-preview-number">पंजीकरण संख्या: {previewRegistrationId}</span>
                        )}
                        {previewUniqueId && (
                          <span className="application-preview-number">यूज़र आईडी: {previewUniqueId}</span>
                        )}
                      </div>
                    </div>
                  </header>
                  {(isFinalSubmitted
                    ? (finalizedPreview ? buildFinalizedPreviewSections(finalizedPreview) : [])
                    : buildPreviewSections()
                  ).map(({ title, rows }, index) => (
                    <section className="application-preview-group" key={title}>
                      <h3><span>{String(index + 1).padStart(2, '0')}</span>{title}</h3>
                      {rows.length ? (
                        <div className="application-preview-grid">
                          {rows.map((row) => (
                            <div className="application-preview-item" key={`${title}-${row.label}`}>
                              <span className="application-preview-item-label">{row.label}</span>
                              <div className="application-preview-item-value">{renderPreviewRowValue(row)}</div>
                            </div>
                          ))}
                        </div>
                      ) : <p className="application-preview-empty">इस चरण में कोई विवरण दर्ज नहीं है।</p>}
                    </section>
                  ))}
                </article>
              )}
            </div>
            {!isFinalSubmitted && (
              <>
                <label className="application-preview-confirm">
                  <input
                    type="checkbox"
                    checked={previewConfirmed}
                    onChange={(event) => {
                      setPreviewConfirmed(event.target.checked);
                      previewConfirmedRef.current = event.target.checked;
                    }}
                  />
                  <span>मैंने सभी विवरण जाँच लिए हैं और अंतिम आवेदन जमा करने की पुष्टि करती/करता हूँ।</span>
                </label>
                <div className="application-preview-actions">
                  <button
                    type="button"
                    className="registration-reset"
                    onClick={() => {
                      previewConfirmedRef.current = false;
                      setPreviewConfirmed(false);
                      setIsPreviewOpen(false);
                    }}
                  >वापस जाएँ</button>
                  <button
                    type="button"
                    className="registration-submit"
                    disabled={!previewConfirmed}
                    onClick={() => {
                      if (previewConfirmedRef.current) businessFormRef.current?.requestSubmit();
                    }}
                  >अंतिम आवेदन जमा करें</button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}




