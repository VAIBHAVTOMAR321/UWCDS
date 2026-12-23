import React, { useState, useEffect, useMemo, useRef } from "react";
import { Container, Table, Button, Modal } from "react-bootstrap";

import "../Secretary_login/SecretaryLeftnav.css";

import { requestWithSession } from '../services/authApi.js';

import { getApplicationFileName, resolveApplicationFileUrl } from '../utils/applicationDisplay.js';
import { getSelectedApplicationSession } from '../utils/applicationSession.js';
import { formatApplicationPreviewValue, getApplicationPreviewLabel, getApplicationPreviewSections } from '../utils/applicationPreviewData.js';
import { printApplicationPreview } from '../utils/applicationPreviewPrint.js';
import { getDocumentEntries } from '../utils/applicationDisplay.js';
import JSZip from 'jszip';
import '../styles/application-preview.css';
import './EkalMahilaDetailsDPO2026_27.css';

import DPOLeftnav from "./DPOLeftnav.jsx";
import DPOHeader from "./DPOHeader.jsx";
import SecretaryExcelExport from "../Secretary_login/SecretaryExcelExport.jsx";
import ReviewAttachmentButtons from "../components/ReviewAttachmentButtons.jsx";

const isImageFile = (path) => /\.(jpe?g|png|gif|webp|bmp|svg)(?:[?#].*)?$/i.test(path);
const isPdfFile = (path) => /\.pdf(?:[?#].*)?$/i.test(path);
const normalizeDistrict = (district) => String(district || '').trim().replace(/\s+/g, ' ');
const getDistrictKey = (district) => normalizeDistrict(district).toLowerCase();

const getDpoStatus = (registration) => registration?.dpo_status || registration?.application_step_4?.dpo_status || '';
const getDpoRemark = (registration) => registration?.dpo_remark || registration?.application_step_4?.dpo_remark || '';
const getSocietyStatus = (registration) => registration?.society_status || registration?.application_step_4?.society_status || '';
const getSocietyRemark = (registration) => registration?.society_remark || registration?.application_step_4?.society_remark || '';

const normalizeStatus = (value) => String(value || '').trim().toLowerCase();

const EkalMahilaDetailsDPO2026_27 = () => {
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
  const [selectedSession] = useState(getSelectedApplicationSession);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [dpoStatus, setDpoStatus] = useState('');
  const [dpoRemark, setDpoRemark] = useState('');
  const dpoDocumentInputRef = useRef(null);
  const [savingDecision, setSavingDecision] = useState(false);
  const [decisionMessage, setDecisionMessage] = useState('');
  const [decisionError, setDecisionError] = useState('');
const [showRemarkModal, setShowRemarkModal] = useState(false);
const [remarkContent, setRemarkContent] = useState('');
const [activeTab, setActiveTab] = useState('all');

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

  const registrationStatus = (registration) =>
    registration?.application_step_4?.status
    || registration?.application_step_3?.status
    || registration?.application_step_2?.status
    || registration?.application_step_1?.status
    || 'N/A';

  const isFormComplete = (registration) => {
    const status = String(registrationStatus(registration) || '').trim().toLowerCase();
    return status === 'complete' || status === 'completed';
  };

  const filteredRegistrations = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    let baseList = registrations;

    if (activeTab === 'all') {
      baseList = registrations;
    } else if (activeTab === 'completed') {
      baseList = registrations.filter(isFormComplete);
    } else if (activeTab === 'dpo_approved') {
      baseList = registrations.filter((reg) => normalizeStatus(getDpoStatus(reg)) === 'approved');
    } else if (activeTab === 'society_approved') {
      baseList = registrations.filter((reg) => normalizeStatus(getSocietyStatus(reg)) === 'approved');
    } else if (activeTab === 'final_approved') {
      baseList = registrations.filter(
        (reg) => normalizeStatus(getDpoStatus(reg)) === 'approved' && normalizeStatus(getSocietyStatus(reg)) === 'approved'
      );
    }

    if (selectedDistrictKeys.size === 0) return baseList;
    return baseList.filter((reg) => selectedDistrictKeys.has(getDistrictKey(reg.district)));
  }, [registrations, selectedDistrictKeys, searchTerm, activeTab]);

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
        // Use the application's existing authenticated request helper.
        // It handles the same session/token flow used by the working pages.
        const data = await requestWithSession(
          `mahila-registration/dpo-list/?session=${encodeURIComponent(selectedSession)}`
        );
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
  }, [selectedSession]);

  const toggleSidebar = () => setSidebarOpen((open) => !open);

  const handleViewDetails = (registration) => {
    if (dpoDocumentInputRef.current) dpoDocumentInputRef.current.value = '';
    setSelectedRegistration(registration);
    setDpoStatus(getDpoStatus(registration));
    setDpoRemark(getDpoRemark(registration));
    setDecisionMessage('');
    setDecisionError('');
    setShowModal(true);
  };

  const handleDownloadAllDocuments = async (registration) => {
    const entries = getDocumentEntries(registration);
    if (entries.length === 0) {
      window.alert('इस आवेदन के लिए कोई दस्तावेज उपलब्ध नहीं है।');
      return;
    }
    const zip = new JSZip();
    const folderName = String(registration.mahila_name || registration.user?.username || 'applicant').replace(/[^a-zA-Z0-9_\-]/g, '_');
    const folder = zip.folder(folderName);
    const usedNames = new Map();
    try {
      for (const entry of entries) {
        const url = resolveApplicationFileUrl(entry.path);
        if (!url) continue;
        const response = await fetch(url);
        if (!response.ok) continue;
        const blob = await response.blob();
        let fileName = entry.fileName;
        if (usedNames.has(fileName)) {
          const count = usedNames.get(fileName) + 1;
          usedNames.set(fileName, count);
          const dotIdx = fileName.lastIndexOf('.');
          if (dotIdx > 0) {
            fileName = fileName.slice(0, dotIdx) + `(${count})` + fileName.slice(dotIdx);
          } else {
            fileName = fileName + `(${count})`;
          }
        } else {
          usedNames.set(fileName, 0);
        }
        folder.file(fileName, blob);
      }
      const content = await zip.generateAsync({ type: 'blob' });
      const downloadUrl = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `${folderName}_documents.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Failed to download documents:', error);
      window.alert('दस्तावेज डाउनलोड करने में समस्या हुई।');
    }
  };

  const handleViewRemark = (remark) => {
    setRemarkContent(remark || '');
    setShowRemarkModal(true);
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
          <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${getApplicationPreviewLabel(field)} खोलें`}>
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

  const renderSection = ({ title, rows }, index) => {
    return (
      <section className="application-preview-group" key={title}>
        <h3><span>{String(index + 1).padStart(2, '0')}</span>{title}</h3>
        {rows.length ? <div className="application-preview-grid">
          {rows.map(({ key, label, value, file }) => (
            <div className="application-preview-item" key={`${title}-${key}`}>
              <span className="application-preview-item-label">{label}</span>
              <div className="application-preview-item-value">
              {file && typeof value === 'string'
                ? renderDocument(key, value)
                : formatApplicationPreviewValue(value)}
              </div>
            </div>
          ))}
        </div> : <p className="application-preview-empty">इस चरण में कोई विवरण दर्ज नहीं है।</p>}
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

  const getWordCount = (value) => String(value || '').trim().split(/\s+/).filter(Boolean).length;

  const getDecisionLabel = (status) => decisionOptions.find((option) => option.value === status)?.label || status || '-';

  const decisionOptions = [
    { value: 'approved', label: 'संस्तुति की जाती है' },
    { value: 'rejected', label: 'अस्वीकृत किया जाता है' },
    { value: 'edit', label: 'सुधार हेतु वापस किया जाना है' },
  ];

  const handleSaveDpoDecision = async () => {
    if (!selectedRegistration?.id) return;
    const words = getWordCount(dpoRemark);
    if (!dpoStatus) {
      setDecisionError('कृपया आवेदन के संबंध में निर्णय चुनें।');
      return;
    }
    if (words < 10 || words > 250) {
      setDecisionError('टिप्पणी 10 से 250 शब्दों के बीच होनी चाहिए।');
      return;
    }

    try {
      setSavingDecision(true);
      setDecisionError('');
      setDecisionMessage('');
      // Reuse requestWithSession so the DPO request uses the app's existing
      // authenticated session handling instead of a separate refresh flow.
      const endpoint = `mahila-registration/dpo-list/?session=${encodeURIComponent(selectedSession)}`;
      const decisionPayload = {
        registration_id: selectedRegistration.id,
        dpo_status: dpoStatus,
        dpo_remark: dpoRemark.trim(),
      };
      const attachment = dpoDocumentInputRef.current?.files?.[0];
      let requestBody = decisionPayload;
      if (attachment) {
        requestBody = new FormData();
        Object.entries(decisionPayload).forEach(([key, value]) => requestBody.append(key, value));
        requestBody.append('district_doc', attachment);
      }
      const responseData = await requestWithSession(endpoint, {
        method: 'PUT',
        body: requestBody,
      });
      if (responseData?.success === false) {
        throw new Error(responseData.message || responseData.detail || 'निर्णय सहेजा नहीं जा सका।');
      }

      // Fetch the GET response again so the table and modal show the values
      // actually stored by the backend, including application_step_4 fields.
      const refreshData = await requestWithSession(endpoint);
      if (refreshData?.success !== true || !Array.isArray(refreshData.data)) {
        throw new Error(refreshData.message || refreshData.detail || 'निर्णय सहेज दिया गया, लेकिन नवीनतम स्थिति लोड नहीं हुई।');
      }

      const refreshedRegistration = refreshData.data.find(
        (item) => Number(item.id) === Number(selectedRegistration.id)
      );
      if (!refreshedRegistration) {
        throw new Error('निर्णय सहेज दिया गया, लेकिन GET response में आवेदन नहीं मिला।');
      }

      setRegistrations(refreshData.data);
      setTotalCount(refreshData.count ?? refreshData.data.length);
      setSelectedRegistration(refreshedRegistration);
      setDpoStatus(getDpoStatus(refreshedRegistration));
      setDpoRemark(getDpoRemark(refreshedRegistration));
      if (dpoDocumentInputRef.current) dpoDocumentInputRef.current.value = '';
      setDecisionMessage('DPO निर्णय सफलतापूर्वक सहेज दिया गया।');
    } catch (error) {
      setDecisionError(error.message || 'निर्णय सहेजने में समस्या हुई।');
    } finally {
      setSavingDecision(false);
    }
  };

   return (
     <div className="dashboard-container">
       <DPOLeftnav
         sidebarOpen={sidebarOpen}
         setSidebarOpen={setSidebarOpen}
         isMobile={isMobile}
         isTablet={isTablet}
       />
       <div className="main-content-dash">
         <DPOHeader
           toggleSidebar={toggleSidebar}
           searchTerm={searchTerm}
           setSearchTerm={setSearchTerm}
         />
         <div className="dashboard-content">
            <Container fluid className="dashboard-box dpo-dashboard-box">
               <div className="dpo-page-heading">
                 <div>
                   <span className="dpo-eyebrow">DPO REVIEW PANEL · {selectedSession}</span>
                   <h4>Mahila Registrations</h4>
                   <p>आवेदनों का विवरण देखें और पूर्ण आवेदन पर अपना निर्णय दर्ज करें।</p>
                 </div>
                 <div className="dpo-toolbar">
                   <details className="position-relative dpo-district-filter">
                     <summary className="btn btn-outline-secondary">
                       जनपद: {selectedDistrictKeys.size ? `${selectedDistrictKeys.size} चयनित` : 'सभी'}
                     </summary>
                     <div className="position-absolute end-0 border rounded shadow bg-white p-3 mt-1 dpo-district-menu">
                       <div className="d-flex justify-content-between align-items-center mb-2">
                         <strong>जनपद चुनें</strong>
                         <button type="button" className="btn btn-sm btn-link p-0" onClick={() => setSelectedDistricts([])} disabled={selectedDistrictKeys.size === 0}>चयन हटाएँ</button>
                       </div>
                       {uniqueDistricts.length ? uniqueDistricts.map((district) => {
                         const districtKey = getDistrictKey(district);
                         return (
                           <div className="form-check" key={districtKey}>
                             <input id={`district-filter-${districtKey}`} type="checkbox" className="form-check-input" checked={selectedDistrictKeys.has(districtKey)} onChange={() => setSelectedDistricts((current) => current.some((selected) => getDistrictKey(selected) === districtKey) ? current.filter((selected) => getDistrictKey(selected) !== districtKey) : [...current, district])} />
                             <label className="form-check-label" htmlFor={`district-filter-${districtKey}`}>{district}</label>
                           </div>
                         );
                       }) : <span className="text-muted">कोई जनपद उपलब्ध नहीं</span>}
                     </div>
                   </details>
                   <SecretaryExcelExport registrations={filteredRegistrations} />
                 </div>
               </div>

               <div className="dpo-stat-grid">
                 <div className="dpo-stat-card dpo-stat-total"><span className="dpo-stat-icon">▦</span><div><small>कुल आवेदन</small><strong>{totalCount}</strong></div></div>
                 <div className="dpo-stat-card"><span className="dpo-stat-icon">✓</span><div><small>पूर्ण आवेदन</small><strong>{filteredRegistrations.filter(isFormComplete).length}</strong></div></div>
                 <div className="dpo-stat-card"><span className="dpo-stat-icon">◷</span><div><small>DPO निर्णय लंबित</small><strong>{filteredRegistrations.filter((r) => isFormComplete(r) && !getDpoStatus(r)).length}</strong></div></div>
                 <div className="dpo-stat-card"><span className="dpo-stat-icon">★</span><div><small>संस्तुत आवेदन</small><strong>{filteredRegistrations.filter((r) => getDpoStatus(r) === 'approved').length}</strong></div></div>
               </div>

               {loading ? (
                 <div className="dpo-state-panel"><div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div><p>आवेदन लोड हो रहे हैं...</p></div>
               ) : loadError ? (
                 <div className="alert alert-danger" role="alert">{loadError}</div>
               ) : filteredRegistrations.length === 0 ? (
                 <div className="dpo-state-panel"><span className="dpo-empty-icon">⌕</span><h5>कोई आवेदन नहीं मिला</h5><p>चयनित जनपद के लिए रिकॉर्ड उपलब्ध नहीं हैं।</p></div>
                ) : (
                  <div className="dpo-table-card">
                    <div className="director-tab-nav" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                      {[
                        { key: 'all', label: 'सभी फॉर्म' },
                        { key: 'completed', label: 'पूर्ण फॉर्म' },
                        { key: 'dpo_approved', label: 'DPO स्वीकृत' },
                        { key: 'society_approved', label: 'सोसाइटी स्वीकृत' },
                        { key: 'final_approved', label: 'अंतिम स्वीकृत' },
                      ].map((tab) => (
                        <button
                          key={tab.key}
                          onClick={() => setActiveTab(tab.key)}
                          className={`btn btn-sm ${activeTab === tab.key ? 'btn-primary' : 'btn-outline-secondary'}`}
                          style={{
                            borderRadius: '8px',
                            padding: '0.5rem 1rem',
                            fontSize: '0.85rem',
                            fontWeight: 500,
                            transition: 'all 0.2s',
                            border: activeTab === tab.key ? '2px solid #0d6efd' : '1px solid #ced4da',
                          }}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                    <div className="dpo-table-heading"><div><h5>आवेदन सूची</h5><span>{filteredRegistrations.length} रिकॉर्ड प्रदर्शित</span></div></div>
                   <div className="table-responsive dpo-table-wrap">
                     <Table className="align-middle dpo-registration-table">
                       <thead><tr>
                         <th>#</th><th>Applicant Name</th><th>Mobile</th><th>Aadhaar</th><th>District</th><th>Guardian</th><th>Village / Ward</th><th>Category</th><th>Business</th><th>Project Cost</th><th>Form Status</th><th>DPO Status</th><th>DPO Remark</th><th>Society Status</th><th>Society Remark</th><th>Action</th>
                       </tr></thead>
                       <tbody>
                         {filteredRegistrations.map((reg, index) => (
                           <tr key={reg.id}>
                             <td className="dpo-row-number">{index + 1}</td>
                             <td className="dpo-applicant-cell">{reg.mahila_name || reg.user?.username || '-'}</td>
                             <td>{reg.mobile || reg.user?.phone || '-'}</td>
                             <td>{reg.adhar_no || '-'}</td>
                             <td>{reg.district || '-'}</td>
                             <td>{reg.application_step_1?.guardian_name || '-'}</td>
                             <td>{reg.application_step_1?.village_ward || '-'}</td>
                             <td>{reg.application_step_2?.category || '-'}</td>
                             <td>{reg.application_step_4?.business_name || reg.application_step_2?.business || '-'}</td>
                             <td>{reg.application_step_4?.project_cost || reg.application_step_2?.application_project_cost || '-'}</td>
                             <td><span className={`badge dpo-status-pill ${getStatusBadge(registrationStatus(reg))}`}>{registrationStatus(reg)}</span></td>
                             <td>{getDpoStatus(reg) ? <span className={`badge dpo-status-pill ${getDpoStatus(reg) === 'approved' ? 'bg-success' : getDpoStatus(reg) === 'rejected' ? 'bg-danger' : 'bg-warning text-dark'}`}>{getDecisionLabel(getDpoStatus(reg))}</span> : <span className="dpo-muted-value">Pending</span>}</td>
                             <td className="dpo-remark-cell" title={getDpoRemark(reg) || ''} onClick={() => handleViewRemark(getDpoRemark(reg))}>{getDpoRemark(reg) || '-'}</td>
<td>{getSocietyStatus(reg) ? <span className={`badge dpo-status-pill ${getSocietyStatus(reg) === 'approved' ? 'bg-success' : getSocietyStatus(reg) === 'rejected' ? 'bg-danger' : 'bg-warning text-dark'}`}>{getDecisionLabel(getSocietyStatus(reg))}</span> : <span className="dpo-muted-value">Pending</span>}</td>
<td className="dpo-remark-cell" title={getSocietyRemark(reg) || ''} onClick={() => handleViewRemark(getSocietyRemark(reg))}>{getSocietyRemark(reg) || '-'}</td>
                             <td><Button variant="outline-primary" size="sm" className="dpo-view-button" onClick={() => handleViewDetails(reg)}>View Details</Button><ReviewAttachmentButtons registration={reg} />{' '}<Button variant="outline-success" size="sm" onClick={(e) => { e.stopPropagation(); handleDownloadAllDocuments(reg); }}>सभी दस्तावेज़ डाउनलोड करें</Button></td>
                           </tr>
                         ))}
                       </tbody>
                     </Table>
                   </div>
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
             <>
             <article className="application-preview-sheet">
               <header className="application-preview-hero">
                 <div className="application-preview-photo">{renderApplicantPhoto(selectedRegistration)}</div>
                 <div className="application-preview-identity">
                   <p className="section-kicker">आवेदन पत्र · पूर्वावलोकन</p>
                   <h3>{selectedRegistration.mahila_name || selectedRegistration.user?.username || 'आवेदक का नाम'}</h3>
                   <p>{selectedRegistration.scheme_name || 'मुख्यमंत्री एकल महिला स्वरोजगार योजना'}</p>
                   <p>{[
                     selectedRegistration.mobile || selectedRegistration.user?.phone,
                     selectedRegistration.district,
                   ].filter(Boolean).join(' · ')}</p>
                   <div className="application-preview-identity-badges">
                     <span className="application-preview-number">पंजीकरण संख्या: {formatApplicationPreviewValue(selectedRegistration.id)}</span>
                     {selectedRegistration.user?.unique_id && (
                       <span className="application-preview-number">यूज़र आईडी: {selectedRegistration.user.unique_id}</span>
                     )}
                   </div>
                 </div>
               </header>
                {getApplicationPreviewSections(selectedRegistration).map(renderSection)}
              </article>
              {isFormComplete(selectedRegistration) && (
                <section className="dpo-decision-panel">
                  <div className="dpo-decision-heading">
                    <span className="dpo-decision-step">DPO</span>
                    <div><h3>आवेदन के संबंध में निर्णय दर्ज करें</h3><p>कृपया आवेदन का परीक्षण करके निर्णय और टिप्पणी दर्ज करें।</p></div>
                  </div>
                  <div className="dpo-decision-form">
                    <label htmlFor="dpo-decision-status">निर्णय चुनें <span>*</span></label>
                    <select id="dpo-decision-status" className="form-select" value={dpoStatus} onChange={(e) => { setDpoStatus(e.target.value); setDecisionError(''); setDecisionMessage(''); }}>
                      <option value="">निर्णय चुनें</option>
                      {decisionOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                    <label className="form-label mt-3" htmlFor="dpo-decision-document">सहायक दस्तावेज़ संलग्न करें (वैकल्पिक)</label>
                    <input
                      ref={dpoDocumentInputRef}
                      id="dpo-decision-document"
                      className="form-control"
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={() => { setDecisionError(''); setDecisionMessage(''); }}
                    />
                    <div className="dpo-remark-label-row"><label htmlFor="dpo-decision-remark">निर्णय के संबंध में टिप्पणी दर्ज करें <span>*</span></label><small>{getWordCount(dpoRemark)} / 250 शब्द</small></div>
                    <textarea id="dpo-decision-remark" className="form-control dpo-decision-textarea" rows={5} value={dpoRemark} maxLength={4000} onChange={(e) => { setDpoRemark(e.target.value); setDecisionError(''); setDecisionMessage(''); }} placeholder="निर्णय के समर्थन में विस्तृत टिप्पणी लिखें (10 से 250 शब्द)..." />
                    <div className={`dpo-live-validation ${getWordCount(dpoRemark) >= 10 && getWordCount(dpoRemark) <= 250 ? 'is-valid' : 'is-invalid'}`}>
                      {getWordCount(dpoRemark) < 10 ? `कम से कम ${10 - getWordCount(dpoRemark)} शब्द और लिखें।` : getWordCount(dpoRemark) > 250 ? `${getWordCount(dpoRemark) - 250} शब्द कम करें।` : 'टिप्पणी की शब्द सीमा सही है।'}
                    </div>
                    {decisionError && <div className="alert alert-danger py-2 mt-3 mb-0">{decisionError}</div>}
                    {decisionMessage && <div className="alert alert-success py-2 mt-3 mb-0">{decisionMessage}</div>}
                    <div className="dpo-decision-actions"><Button variant="primary" onClick={handleSaveDpoDecision} disabled={savingDecision || !dpoStatus || getWordCount(dpoRemark) < 10 || getWordCount(dpoRemark) > 250}>{savingDecision ? 'सहेजा जा रहा है...' : 'निर्णय सहेजें'}</Button></div>
                  </div>
                </section>
              )}
             </>
           )}
         </Modal.Body>
         <Modal.Footer>
           <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
         </Modal.Footer>
        </Modal>
        <Modal show={showRemarkModal} onHide={() => setShowRemarkModal(false)} size="lg" centered className="application-preview-print-modal" dialogClassName="application-preview-secretary">
          <Modal.Header closeButton>
            <Modal.Title>पूर्ण टिप्पणी</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="dpo-remark-modal-body">{remarkContent || '-'}</div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowRemarkModal(false)}>Close</Button>
          </Modal.Footer>
        </Modal>
      </div>
   );
 };

export default EkalMahilaDetailsDPO2026_27;