import React, { useState, useEffect, useMemo } from "react";
import { Container, Table, Button, Modal } from "react-bootstrap";

import "../Secretary_login/SecretaryLeftnav.css";

import { requestWithSession } from '../services/authApi.js';
import { getApplicationFileName, getBankDetailRows, resolveApplicationFileUrl } from '../utils/applicationDisplay.js';
import { printApplicationPreview } from '../utils/applicationPreviewPrint.js';
import '../styles/application-preview.css';
import DirectoredHeader from "./DirectoredHeader.jsx";
import DirectoredLeftnav from "./DirectoredLeftnav.jsx";
import SecretaryExcelExport from "../Secretary_login/SecretaryExcelExport.jsx";




const FIELD_LABELS = {
  mahila_name: 'Mahila Name',
  mobile: 'Mobile',
  adhar_no: 'Aadhaar Number',
  scheme_name: 'Scheme',
  guardian_name: 'Guardian Name',
  mother_name: 'Mother Name',
  village_ward: 'Village / Ward',
  development_project: 'Development Project',
  birth_date: 'Birth Date',
  family_income: 'Family Income',
  pension_details: 'Pension Details',
  perman_add_proof: 'Permanent Address Proof Number',
  certifi_issue_date: 'Certificate Issue Date',
  other_department_funds: 'Other Department Funds',
  other_department_name: 'Other Department Name',
  other_department_amount: 'Other Department Amount',
  no_double_benefit_declaration: 'No Double Benefit Declaration',
  application_project_cost: 'Application Project Cost',
  application_support_amount: 'Application Support Amount',
  application_contribution_source: 'Application Contribution Source',
  domicile_proof: 'Domicile Proof',
  birth_proof: 'Birth Proof',
  category_proof: 'Category Proof',
  income_proof: 'Income Proof',
  pension_proof: 'Pension Proof',
  bank_passbook_file: 'Bank Passbook',
  no_double_benefit_proof: 'No Double Benefit Proof',
  declarant_name: 'Declarant Name',
  signature_name: 'Signature Name',
  business_name: 'Business Name',
  business_district: 'Business District',
  business_block: 'Business Block',
  business_locality: 'Business Locality',
  workplace_type: 'Workplace Type',
  annual_rent: 'Annual Rent',
  project_cost: 'Project Cost',
  support_amount: 'Support Amount',
  contribution: 'Contribution',
  contribution_source: 'Contribution Source',
  bank_loan_details: 'Bank Loan Details',
  linked_bank_account_details: 'Linked Bank Account Details',
  contribution_account_details: 'Contribution Account Details',
  bank_detail_account_holder: 'खाताधारक का नाम',
  bank_detail_bank_name: 'बैंक का नाम',
  bank_detail_branch: 'बैंक शाखा का नाम',
  bank_detail_ifsc: 'IFSC कोड',
  account_holder_name: 'खाताधारक का नाम',
  bank_name: 'बैंक का नाम',
  branch_name: 'बैंक शाखा का नाम',
  ifsc_code: 'IFSC कोड',
};
const DOCUMENT_FIELDS = [
  'photo', 'domicile_proof', 'birth_proof', 'category_proof',
  'income_proof', 'pension_proof', 'bank_passbook_file', 'no_double_benefit_proof',
];
const isImageFile = (path) => /\.(jpe?g|png|gif|webp|bmp|svg)(?:[?#].*)?$/i.test(path);
const isPdfFile = (path) => /\.pdf(?:[?#].*)?$/i.test(path);
const formatLabel = (name) => FIELD_LABELS[name] || name.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
const formatValue = (value) => {
  if (value === null || value === undefined || value === '') return '-';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value) || typeof value === 'object') return JSON.stringify(value, null, 2);
  return String(value);
};
const normalizeDistrict = (district) => String(district || '').trim().replace(/\s+/g, ' ');
const getDistrictKey = (district) => normalizeDistrict(district).toLowerCase();

const DirectoredDeatils2627 = () => {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const width = window.innerWidth;
      return width >= 1024;
    }
    return true;
  });
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [registrations, setRegistrations] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const uniqueDistricts = useMemo(() => {
    const districtsByKey = new Map();
    registrations.forEach((reg) => {
      const district = normalizeDistrict(reg.district);
      const key = getDistrictKey(district);
      if (key && !districtsByKey.has(key)) districtsByKey.set(key, district);
    });
    return [...districtsByKey.values()].sort((a, b) => a.localeCompare(b, 'hi'));
  }, [registrations]);

  const [selectedDistricts, setSelectedDistricts] = useState([]);
  const selectedDistrictKeys = useMemo(
    () => new Set(selectedDistricts.map(getDistrictKey)),
    [selectedDistricts],
  );

  const filteredRegistrations = useMemo(() => {
    if (selectedDistrictKeys.size === 0) return registrations;
    return registrations.filter((reg) => selectedDistrictKeys.has(getDistrictKey(reg.district)));
  }, [registrations, selectedDistrictKeys]);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const loadRegistrations = async () => {
      try {
        setLoading(true);
        const data = await requestWithSession('director/mahila-registrations');
        if (data.success !== true || !Array.isArray(data.data)) {
          throw new Error(data.message || data.detail || data.error || 'Failed to load registrations.');
        }
        if (data.success && data.data) {
          setRegistrations(data.data);
          setTotalCount(data.count || data.data.length);
        }
      } catch (error) {
        console.error('Failed to fetch registrations:', error);
        setLoadError(error.message || 'Failed to load registrations.');
      } finally {
        setLoading(false);
      }
    };

    loadRegistrations();
  }, []);

  const toggleSidebar = () => setSidebarOpen((open) => !open);

  const handleViewDetails = (registration) => {
    setSelectedRegistration(registration);
    setShowModal(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const badges = {
      'registered': 'bg-success',
      'pending': 'bg-warning text-dark',
      'approved': 'bg-info',
      'rejected': 'bg-danger',
      'completed': 'bg-primary'
    };
    const normalized = String(status || '').toLowerCase();
    return badges[normalized] || (normalized === 'complete' ? 'bg-primary' : 'bg-secondary');
  };

  const renderDocument = (field, path) => {
    const url = resolveApplicationFileUrl(path);
    if (!url) return '-';
    return (
      <div className="application-preview-file">
        <a href={url} target="_blank" rel="noopener noreferrer">{getApplicationFileName(path)}</a>
        {isImageFile(path) && (
          <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${formatLabel(field)}`}>
            <img
              src={url}
              alt={getApplicationFileName(path)}
              onError={(event) => { event.currentTarget.style.display = 'none'; }}
            />
          </a>
        )}
        {isPdfFile(path) && <span className="application-preview-number">PDF दस्तावेज़</span>}
      </div>
    );
  };

  const renderSection = (title, record, step3 = false) => {
    if (!record || typeof record !== 'object') return null;
    const rows = Object.entries(record).filter(([key, value]) =>
      !['status', 'created_at', 'updated_at', 'bank_details'].includes(key)
      && value !== null
      && value !== ''
    );
    const bankDetailRows = getBankDetailRows(record.bank_details);
    if (!rows.length && !bankDetailRows.length) return null;
    return (
      <section className="application-preview-group" key={title}>
        <h3>{title}</h3>
        <div className="application-preview-grid">
          {rows.map(([key, value]) => (
            <div className="application-preview-item" key={`${title}-${key}`}>
              <span className="application-preview-item-label">{formatLabel(key)}</span>
              <div className="application-preview-item-value">
              {step3 && DOCUMENT_FIELDS.includes(key) && typeof value === 'string'
                ? renderDocument(key, value)
                : formatValue(value)}
              </div>
            </div>
          ))}
          {bankDetailRows.map(({ label, value }) => (
            <div className="application-preview-item" key={`${title}-${label}`}>
              <span className="application-preview-item-label">{label}</span>
              <div className="application-preview-item-value">{formatValue(value)}</div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  const renderApplicantPhoto = (registration) => {
    const path = registration?.application_step_3?.photo || '';
    const url = resolveApplicationFileUrl(path);
    if (url && isImageFile(path)) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label="आवेदक की फोटो खोलें">
          <img
            src={url}
            alt={`${registration.mahila_name || 'आवेदक'} की फोटो`}
            onError={(event) => { event.currentTarget.style.display = 'none'; }}
          />
        </a>
      );
    }
    if (url) {
      return <a href={url} target="_blank" rel="noopener noreferrer">फोटो दस्तावेज़ देखें</a>;
    }
    return <span>आवेदक की फोटो</span>;
  };

  const registrationStatus = (registration) =>
    registration?.application_step_4?.status
    || registration?.application_step_3?.status
    || registration?.application_step_2?.status
    || registration?.application_step_1?.status
    || 'N/A';

   return (
     <div className="dashboard-container">
       <DirectoredLeftnav
         sidebarOpen={sidebarOpen}
         setSidebarOpen={setSidebarOpen}
         isMobile={isMobile}
         isTablet={isTablet}
       />
       <div className="main-content-dash">
         <DirectoredHeader
           toggleSidebar={toggleSidebar}
           searchTerm={searchTerm}
           setSearchTerm={setSearchTerm}
         />
         <div className="dashboard-content">
            <Container fluid className="dashboard-box">
              <div className="d-flex justify-content-between align-items-start mb-3 gap-3 flex-wrap">
                <div>
                  <h4>Mahila Registrations</h4>
                  <span className="badge bg-primary fs-6">Total: {totalCount}</span>
                </div>
                <div className="d-flex align-items-center gap-2 ms-auto flex-wrap">
                  <details className="position-relative">
                    <summary className="btn btn-outline-secondary">
                      जनपद: {selectedDistrictKeys.size ? `${selectedDistrictKeys.size} चयनित` : 'सभी'}
                    </summary>
                    <div
                      className="position-absolute end-0 border rounded shadow bg-white p-3 mt-1"
                      style={{ width: '260px', maxHeight: '320px', overflowY: 'auto', zIndex: 1050 }}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <strong>जनपद चुनें</strong>
                        <button
                          type="button"
                          className="btn btn-sm btn-link p-0"
                          onClick={() => setSelectedDistricts([])}
                          disabled={selectedDistrictKeys.size === 0}
                        >
                          चयन हटाएँ
                        </button>
                      </div>
                      {uniqueDistricts.length ? uniqueDistricts.map((district) => {
                        const districtKey = getDistrictKey(district);
                        return (
                          <div className="form-check" key={districtKey}>
                            <input
                              id={`district-filter-${districtKey}`}
                              type="checkbox"
                              className="form-check-input"
                              checked={selectedDistrictKeys.has(districtKey)}
                              onChange={() => {
                                setSelectedDistricts((current) => (
                                  current.some((selected) => getDistrictKey(selected) === districtKey)
                                    ? current.filter((selected) => getDistrictKey(selected) !== districtKey)
                                    : [...current, district]
                                ));
                              }}
                            />
                            <label className="form-check-label" htmlFor={`district-filter-${districtKey}`}>
                              {district}
                            </label>
                          </div>
                        );
                      }) : <span className="text-muted">कोई जनपद उपलब्ध नहीं</span>}
                    </div>
                  </details>
                  <SecretaryExcelExport registrations={filteredRegistrations} />
                </div>
              </div>

             {loading ? (
               <div className="text-center py-5">
                 <div className="spinner-border text-primary" role="status">
                   <span className="visually-hidden">Loading...</span>
                 </div>
               </div>
              ) : loadError ? (
                 <div className="alert alert-danger" role="alert">{loadError}</div>
              ) : filteredRegistrations.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  No registrations found
                </div>
              ) : (
                <div className="table-responsive">
                  <Table striped bordered hover className="align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Mobile</th>
                        <th>Aadhaar</th>
                        <th>District</th>
                        <th>Guardian</th>
                        <th>Village / Ward</th>
                        <th>Category</th>
                        <th>Business</th>
                        <th>Project Cost</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRegistrations.map((reg, index) => (
                       <tr key={reg.id}>
                         <td>{index + 1}</td>
                         <td>{reg.mahila_name || reg.user?.username || '-'}</td>
                         <td>{reg.mobile || reg.user?.phone || '-'}</td>
                         <td>{reg.adhar_no || '-'}</td>
                         <td>{reg.district || '-'}</td>
                         <td>{reg.application_step_1?.guardian_name || '-'}</td>
                         <td>{reg.application_step_1?.village_ward || '-'}</td>
                         <td>{reg.application_step_2?.category || '-'}</td>
                         <td>{reg.application_step_4?.business_name || reg.application_step_2?.business || '-'}</td>
                         <td>{reg.application_step_4?.project_cost || reg.application_step_2?.application_project_cost || '-'}</td>
                         <td>
                           <span className={`badge ${getStatusBadge(registrationStatus(reg))}`}>
                             {registrationStatus(reg)}
                           </span>
                         </td>
                         <td>
                           <Button 
                             variant="outline-primary" 
                             size="sm"
                             onClick={() => handleViewDetails(reg)}
                           >
                             View Details
                           </Button>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </Table>
               </div>
             )}
           </Container>
         </div>
       </div>

       <Modal show={showModal} onHide={() => setShowModal(false)} size="xl" centered className="application-preview-print-modal" dialogClassName="application-preview-secretary">
         <Modal.Header closeButton>
           <Modal.Title>आवेदन का विवरण - {selectedRegistration?.mahila_name || 'N/A'}</Modal.Title>
           <Button
             variant="primary"
             className="application-preview-download"
             onClick={(event) => printApplicationPreview(event.currentTarget.closest('.application-preview-print-modal'))
               .catch((error) => window.alert(error.message))}
             disabled={!selectedRegistration}
           >
             डाउनलोड करें
           </Button>
         </Modal.Header>
         <Modal.Body>
           {selectedRegistration && (
             <article className="application-preview-sheet">
               <header className="application-preview-hero">
                 <div className="application-preview-photo">{renderApplicantPhoto(selectedRegistration)}</div>
                 <div className="application-preview-identity">
                   <p className="section-kicker">आवेदन पत्र · सचिवालय दृश्य</p>
                   <h3>{selectedRegistration.mahila_name || selectedRegistration.user?.username || 'आवेदक का नाम'}</h3>
                   <p>{selectedRegistration.scheme_name || 'मुख्यमंत्री एकल महिला स्वरोजगार योजना'}</p>
                   <p>{[
                     selectedRegistration.mobile || selectedRegistration.user?.phone,
                     selectedRegistration.district,
                   ].filter(Boolean).join(' · ')}</p>
                   <div className="application-preview-identity-badges">
                     <span className="application-preview-number">पंजीकरण संख्या: {formatValue(selectedRegistration.id)}</span>
                     {selectedRegistration.user?.unique_id && (
                       <span className="application-preview-number">यूज़र आईडी: {selectedRegistration.user.unique_id}</span>
                     )}
                   </div>
                 </div>
               </header>
               <section className="application-preview-group">
                 <h3><span>01</span>आवेदक एवं पंजीकरण विवरण</h3>
                 <div className="application-preview-grid">
                   {[
                     ['लॉगिन आईडी', selectedRegistration.login],
                     ['यूज़र रिकॉर्ड आईडी', selectedRegistration.user?.id],
                     ['यूज़र नाम', selectedRegistration.user?.username],
                     ['ईमेल', selectedRegistration.user?.email],
                     ['भूमिका', selectedRegistration.user?.role],
                     ['जनपद', selectedRegistration.district],
                   ].map(([label, value]) => (
                     <div className="application-preview-item" key={label}>
                       <span className="application-preview-item-label">{label}</span>
                       <div className="application-preview-item-value">{formatValue(value)}</div>
                     </div>
                   ))}
                 </div>
               </section>
               {renderSection('02 · व्यक्तिगत जानकारी', selectedRegistration.application_step_1)}
               {renderSection('03 · पात्रता, आय एवं व्यवसाय', selectedRegistration.application_step_2)}
               {renderSection('04 · दस्तावेज एवं घोषणा', selectedRegistration.application_step_3, true)}
               {renderSection('05 · व्यवसाय एवं परियोजना विवरण', selectedRegistration.application_step_4)}
             </article>
           )}
         </Modal.Body>
         <Modal.Footer>
           <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
         </Modal.Footer>
       </Modal>
     </div>
   );
 };

export default DirectoredDeatils2627;