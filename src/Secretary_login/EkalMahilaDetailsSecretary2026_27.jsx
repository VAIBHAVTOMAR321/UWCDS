import React, { useState, useEffect, useMemo } from "react";
import { Container, Table, Button, Modal } from "react-bootstrap";

import "../Secretary_login/SecretaryLeftnav.css";
import SecretaryHeader from "./SecretaryHeader.jsx";
import SecretaryLeftNav from "./SecretaryLeftNav.jsx";
import { requestWithSession } from '../services/authApi.js';
import { getApplicationFileName, resolveApplicationFileUrl } from '../utils/applicationDisplay.js';
import { getSelectedApplicationSession } from '../utils/applicationSession.js';
import { formatApplicationPreviewValue, getApplicationPreviewLabel, getApplicationPreviewSections } from '../utils/applicationPreviewData.js';
import { printApplicationPreview } from '../utils/applicationPreviewPrint.js';
import { getDocumentEntries } from '../utils/applicationDisplay.js';
import JSZip from 'jszip';
import '../styles/application-preview.css';
import SecretaryExcelExport from './SecretaryExcelExport.jsx';
import './EkalMahilaDetailsSecretary2026_27.css';
import ReviewAttachmentButtons from '../components/ReviewAttachmentButtons.jsx';

const isImageFile = (path) => /\.(jpe?g|png|gif|webp|bmp|svg)(?:[?#].*)?$/i.test(path);
const isPdfFile = (path) => /\.pdf(?:[?#].*)?$/i.test(path);
const normalizeDistrict = (district) => String(district || '').trim().replace(/\s+/g, ' ');
const getDistrictKey = (district) => normalizeDistrict(district).toLowerCase();
const getSocietyStatus = (registration) => registration?.society_status || registration?.application_step_4?.society_status || '';
const getSocietyRemark = (registration) => registration?.society_remark || registration?.application_step_4?.society_remark || '';
const getDpoStatus = (registration) => registration?.dpo_status || registration?.application_step_4?.dpo_status || '';
const getDpoRemark = (registration) => registration?.dpo_remark || registration?.application_step_4?.dpo_remark || '';

const normalizeStatus = (value) => String(value || '').trim().toLowerCase();

const EkalMahilaDetailsSecretary2026_27 = () => {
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
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [showModal, setShowModal] = useState(false);
const [showRemarkModal, setShowRemarkModal] = useState(false);
const [remarkContent, setRemarkContent] = useState('');
const [activeTab, setActiveTab] = useState('completed');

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

  const completedRegistrations = useMemo(
    () => registrations.filter((reg) => ['complete', 'completed'].includes(String(
      reg?.application_step_4?.status || reg?.application_step_3?.status || reg?.application_step_2?.status || reg?.application_step_1?.status || ''
    ).trim().toLowerCase())),
    [registrations],
  );

  const filteredRegistrations = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    let baseList = registrations;

    if (activeTab === 'completed') {
      baseList = registrations.filter((reg) => normalizeStatus(reg?.application_step_4?.status || reg?.application_step_3?.status || reg?.application_step_2?.status || reg?.application_step_1?.status || '') === 'completed' || normalizeStatus(reg?.application_step_4?.status || reg?.application_step_3?.status || reg?.application_step_2?.status || reg?.application_step_1?.status || '') === 'complete');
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

  const dashboardCounts = useMemo(() => ({
    total: completedRegistrations.length,
    dpoReviewed: completedRegistrations.filter((reg) => Boolean(getDpoStatus(reg))).length,
    dpoPending: completedRegistrations.filter((reg) => !getDpoStatus(reg)).length,
    societyPending: completedRegistrations.filter((reg) => Boolean(String(getDpoStatus(reg) || '').trim()) && !String(getSocietyStatus(reg) || '').trim()).length,
    societyReviewed: completedRegistrations.filter((reg) => Boolean(String(getSocietyStatus(reg) || '').trim())).length,
  }), [completedRegistrations]);

  const displayValue = (value) => value === null || value === undefined || value === '' ? '-' : value;
  const statusTone = (value) => {
    const status = String(value || '').toLowerCase();
    if (!status) return 'is-empty';
    if (['recommended', 'approved', 'accepted', 'complete', 'completed'].includes(status)) return 'is-positive';
    if (['rejected', 'rejected_invalid', 'declined'].includes(status)) return 'is-negative';
    if (['returned_for_correction', 'pending', 'under_review'].includes(status)) return 'is-pending';
    return 'is-neutral';
  };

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
        const data = await requestWithSession(
          `director/mahila-registrations?session=${encodeURIComponent(selectedSession)}`,
        );
        if (data.success !== true || !Array.isArray(data.data)) {
          throw new Error(data.message || data.detail || data.error || 'Failed to load registrations.');
        }
        if (data.success && data.data) {
          setRegistrations(data.data);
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
    setSelectedRegistration(registration);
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
        </div> : <p className="application-preview-empty">No information has been provided in this section.</p>}
      </section>
    );
  };

  const renderApplicantPhoto = (registration) => {
    const path = registration?.application_step_3?.photo || '';
    const url = resolveApplicationFileUrl(path);
    if (url && isImageFile(path)) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Applicant photo खोलें">
          <img
            src={url}
            alt={`${registration.mahila_name || 'आवेदक'} की फोटो`}
            onError={(event) => { event.currentTarget.style.display = 'none'; }}
          />
        </a>
      );
    }
    if (url) {
      return <a href={url} target="_blank" rel="noopener noreferrer">View photo document</a>;
    }
    return <span>Applicant photo</span>;
  };

  const registrationStatus = (registration) =>
    registration?.application_step_4?.status
    || registration?.application_step_3?.status
    || registration?.application_step_2?.status
    || registration?.application_step_1?.status
    || 'N/A';

   return (
     <div className="dashboard-container">
       <SecretaryLeftNav
         sidebarOpen={sidebarOpen}
         setSidebarOpen={setSidebarOpen}
         isMobile={isMobile}
         isTablet={isTablet}
       />
       <div className="main-content-dash">
         <SecretaryHeader
           toggleSidebar={toggleSidebar}
           searchTerm={searchTerm}
           setSearchTerm={setSearchTerm}
         />
         <div className="dashboard-content">
            <Container fluid className="dashboard-box">
              <div className="secretary-page-heading">
                <div>
                  <span className="secretary-eyebrow">APPLICATION MANAGEMENT</span>
                  <h1>Completed Applications</h1>
                  <p>Review applicant details and monitor DPO and Society decisions.</p>
                </div>
                <div className="secretary-toolbar">
                  <details className="secretary-district-filter">
                    <summary className="btn btn-outline-secondary">
                      District: {selectedDistrictKeys.size ? `${selectedDistrictKeys.size} selected` : 'All districts'}
                    </summary>
                    <div className="secretary-district-menu">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <strong>Select districts</strong>
                        <button type="button" className="btn btn-sm btn-link p-0"
                          onClick={() => setSelectedDistricts([])} disabled={selectedDistrictKeys.size === 0}>
                          Clear
                        </button>
                      </div>
                      {uniqueDistricts.length ? uniqueDistricts.map((district) => {
                        const districtKey = getDistrictKey(district);
                        return <div className="form-check" key={districtKey}>
                          <input id={`secretary-district-${districtKey}`} type="checkbox" className="form-check-input"
                            checked={selectedDistrictKeys.has(districtKey)}
                            onChange={() => setSelectedDistricts((current) => current.some((item) => getDistrictKey(item) === districtKey)
                              ? current.filter((item) => getDistrictKey(item) !== districtKey) : [...current, district])} />
                          <label className="form-check-label" htmlFor={`secretary-district-${districtKey}`}>{district}</label>
                        </div>;
                      }) : <span className="text-muted">No districts available</span>}
                    </div>
                  </details>
                  <SecretaryExcelExport registrations={filteredRegistrations} />
                </div>
              </div>

              <div className="secretary-stats-grid">
                <div className="secretary-stat-card stat-pending"><span className="stat-icon">D</span><div><small>DPO Pending</small><strong>{dashboardCounts.dpoPending}</strong><span>Awaiting DPO decision</span></div></div>
                <div className="secretary-stat-card stat-reviewed"><span className="stat-icon">✓</span><div><small>DPO Reviewed</small><strong>{dashboardCounts.dpoReviewed}</strong><span>DPO decision recorded</span></div></div>
                <div className="secretary-stat-card stat-society-pending"><span className="stat-icon">S</span><div><small>Society Pending</small><strong>{dashboardCounts.societyPending}</strong><span>Awaiting Society decision</span></div></div>
                <div className="secretary-stat-card stat-society-reviewed"><span className="stat-icon">✓</span><div><small>Society Reviewed</small><strong>{dashboardCounts.societyReviewed}</strong><span>Society decision recorded</span></div></div>
              </div>

              <div className="secretary-tab-nav" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                {[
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
                  No completed applications found
                </div>
              ) : (
                <div className="table-responsive secretary-table-wrap">
                  <Table hover className="align-middle secretary-applications-table">
                    <thead>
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
                        <th>Form Status</th>
                        <th>DPO Status</th>
                        <th>DPO Remark</th>
                        <th>Society Status</th>
                        <th>Society Remark</th>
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
                         <td><span className="secretary-status-pill is-positive">Complete</span></td>
<td><span className={`secretary-status-pill ${statusTone(getDpoStatus(reg))}`}>{displayValue(getDpoStatus(reg))}</span></td>
<td className="secretary-remark-cell" title={getDpoRemark(reg) || ''} onClick={() => handleViewRemark(getDpoRemark(reg))}>{displayValue(getDpoRemark(reg))}</td>
<td><span className={`secretary-status-pill ${statusTone(getSocietyStatus(reg))}`}>{displayValue(getSocietyStatus(reg))}</span></td>
<td className="secretary-remark-cell" title={getSocietyRemark(reg) || ''} onClick={() => handleViewRemark(getSocietyRemark(reg))}>{displayValue(getSocietyRemark(reg))}</td>
<td><Button variant="outline-primary" size="sm" className="secretary-view-button" onClick={() => handleViewDetails(reg)}>View Details</Button><ReviewAttachmentButtons registration={reg} />{' '}<Button variant="outline-success" size="sm" onClick={(e) => { e.stopPropagation(); handleDownloadAllDocuments(reg); }}>सभी दस्तावेज़ डाउनलोड करें</Button></td>
                       </tr>
                     ))}
                   </tbody>
                 </Table>
               </div>
             )}
           </Container>
         </div>
       </div>

       <Modal show={showModal} onHide={() => setShowModal(false)} size="xl" centered className="application-preview-print-modal" dialogClassName="application-preview-secretary secretary-details-dialog">
         <Modal.Header closeButton>
           <Modal.Title>Application Details - {selectedRegistration?.mahila_name || 'N/A'}</Modal.Title>
           <Button
             variant="primary"
             className="application-preview-download"
             onClick={(event) => printApplicationPreview(event.currentTarget.closest('.application-preview-print-modal'))
               .catch((error) => window.alert(error.message))}
             disabled={!selectedRegistration}
           >
             Download / Print
           </Button>
         </Modal.Header>
         <Modal.Body>
           {selectedRegistration && (
             <article className="application-preview-sheet">
               <header className="application-preview-hero">
                 <div className="application-preview-photo">{renderApplicantPhoto(selectedRegistration)}</div>
                 <div className="application-preview-identity">
                   <p className="section-kicker">APPLICATION PREVIEW</p>
                   <h3>{selectedRegistration.mahila_name || selectedRegistration.user?.username || 'Applicant'}</h3>
                   <p>{selectedRegistration.scheme_name || 'Chief Minister Single Women Self-Employment Scheme'}</p>
                   <p>{[
                     selectedRegistration.mobile || selectedRegistration.user?.phone,
                     selectedRegistration.district,
                   ].filter(Boolean).join(' · ')}</p>
                   <div className="application-preview-identity-badges">
                     <span className="application-preview-number">Registration ID: {formatApplicationPreviewValue(selectedRegistration.id)}</span>
                     {selectedRegistration.user?.unique_id && (
                       <span className="application-preview-number">User ID: {selectedRegistration.user.unique_id}</span>
                     )}
                   </div>
                 </div>
               </header>
               {getApplicationPreviewSections(selectedRegistration).map(renderSection)}
             </article>
           )}
         </Modal.Body>
         <Modal.Footer>
           <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
         </Modal.Footer>
        </Modal>
        <Modal show={showRemarkModal} onHide={() => setShowRemarkModal(false)} size="lg" centered className="application-preview-print-modal" dialogClassName="application-preview-secretary secretary-details-dialog">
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

export default EkalMahilaDetailsSecretary2026_27;