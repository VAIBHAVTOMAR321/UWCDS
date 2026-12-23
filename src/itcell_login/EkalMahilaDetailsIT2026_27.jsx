import React, { useState, useEffect, useMemo } from "react";
import { Container, Table, Button, Modal } from "react-bootstrap";

import "../Secretary_login/SecretaryLeftnav.css";

import { requestWithSession } from '../services/authApi.js';
import { getApplicationFileName, resolveApplicationFileUrl } from '../utils/applicationDisplay.js';
import { getSelectedApplicationSession } from '../utils/applicationSession.js';
import { formatApplicationPreviewValue, getApplicationPreviewLabel, getApplicationPreviewSections } from '../utils/applicationPreviewData.js';
import { printApplicationPreview } from '../utils/applicationPreviewPrint.js';
import '../styles/application-preview.css';
import './EkalMahilaDetailsIT2026_27.css';


import SecretaryExcelExport from "../Secretary_login/SecretaryExcelExport.jsx";
import ITcellLeftnav from "./ITcellLeftnav.jsx";
import ITcellHeader from "./ITcellHeader.jsx";
import ReviewAttachmentButtons from "../components/ReviewAttachmentButtons.jsx";
import { getDocumentEntries } from '../utils/applicationDisplay.js';
import JSZip from 'jszip';

const isImageFile = (path) => /\.(jpe?g|png|gif|webp|bmp|svg)(?:[?#].*)?$/i.test(path);
const isPdfFile = (path) => /\.pdf(?:[?#].*)?$/i.test(path);
const normalizeDistrict = (district) => String(district || '').trim().replace(/\s+/g, ' ');
const getDistrictKey = (district) => normalizeDistrict(district).toLowerCase();
const getDpoStatus = (registration) => registration?.dpo_status || registration?.application_step_4?.dpo_status || '';
const getDpoRemark = (registration) => registration?.dpo_remark || registration?.application_step_4?.dpo_remark || '';
const getSocietyStatus = (registration) => registration?.society_status || registration?.application_step_4?.society_status || '';
const getSocietyRemark = (registration) => registration?.society_remark || registration?.application_step_4?.society_remark || '';
const getDecisionLabel = (status) => {
  const labels = { approved: 'संस्तुति की जाती है', rejected: 'अस्वीकृत किया जाता है', edit: 'सुधार हेतु वापस किया जाना है' };
  return labels[status] || status || '-';
};

const normalizeStatus = (value) => String(value || '').trim().toLowerCase();
const isFormComplete = (registration) => {
  const status = normalizeStatus(
    registration?.application_step_4?.status ||
      registration?.application_step_3?.status ||
      registration?.application_step_2?.status ||
      registration?.application_step_1?.status ||
      'N/A'
  );
  return status === 'complete' || status === 'completed';
};

const EkalMahilaDetailsIT2026_27 = () => {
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
        const data = await requestWithSession(
          `director/mahila-registrations?session=${encodeURIComponent(selectedSession)}`,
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

  const registrationStatus = (registration) =>
    registration?.application_step_4?.status
    || registration?.application_step_3?.status
    || registration?.application_step_2?.status
    || registration?.application_step_1?.status
    || 'N/A';

   return (
     <div className="dashboard-container">
       <ITcellLeftnav
         sidebarOpen={sidebarOpen}
         setSidebarOpen={setSidebarOpen}
         isMobile={isMobile}
         isTablet={isTablet}
       />
       <div className="main-content-dash">
         <ITcellHeader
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
              <div className="it-table-card" style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9', overflow: 'hidden', marginTop: '1rem' }}>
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
                <div className="it-table-heading" style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                  <div>
                    <h5 style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: '#0f172a' }}>आवेदन सूची</h5>
                    <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block', marginTop: '0.25rem' }}>{filteredRegistrations.length} रिकॉर्ड प्रदर्शित</span>
                  </div>
                </div>
                <div className="it-table-wrap" style={{ overflowX: 'auto' }}>
                  <Table className="align-middle it-registration-table" striped bordered hover style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                    <thead className="table-light">
                      <tr style={{ background: '#f8fafc' }}>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>#</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Name</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Mobile</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Aadhaar</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>District</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Guardian</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Village / Ward</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Category</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Business</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Project Cost</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Form Status</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>DPO Status</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>DPO Remark</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Society Status</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Society Remark</th>
                        <th style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody style={{ fontSize: '0.85rem' }}>
                      {filteredRegistrations.map((reg, index) => (
                       <tr key={reg.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}>
                          <td className="it-row-number" style={{ padding: '0.75rem', fontWeight: '600', color: '#64748b' }}>{index + 1}</td>
                          <td className="it-applicant-cell" style={{ padding: '0.75rem', fontWeight: '500', color: '#0f172a' }}>{reg.mahila_name || reg.user?.username || '-'}</td>
                          <td style={{ padding: '0.75rem', color: '#334155' }}>{reg.mobile || reg.user?.phone || '-'}</td>
                          <td style={{ padding: '0.75rem', color: '#334155' }}>{reg.adhar_no || '-'}</td>
                          <td style={{ padding: '0.75rem', color: '#334155' }}>{reg.district || '-'}</td>
                          <td style={{ padding: '0.75rem', color: '#334155' }}>{reg.application_step_1?.guardian_name || '-'}</td>
                          <td style={{ padding: '0.75rem', color: '#334155' }}>{reg.application_step_1?.village_ward || '-'}</td>
                          <td style={{ padding: '0.75rem', color: '#334155' }}>{reg.application_step_2?.category || '-'}</td>
                          <td style={{ padding: '0.75rem', color: '#334155' }}>{reg.application_step_4?.business_name || reg.application_step_2?.business || '-'}</td>
                          <td style={{ padding: '0.75rem', color: '#334155' }}>{reg.application_step_4?.project_cost || reg.application_step_2?.application_project_cost || '-'}</td>
                          <td style={{ padding: '0.75rem' }}><span className={`badge ${getStatusBadge(registrationStatus(reg))}`}>{registrationStatus(reg)}</span></td>
                          <td style={{ padding: '0.75rem' }}><span className={`badge dpo-status-pill ${getDpoStatus(reg) === 'approved' ? 'bg-success' : getDpoStatus(reg) === 'rejected' ? 'bg-danger' : 'bg-warning text-dark'}`}>{getDecisionLabel(getDpoStatus(reg)) || 'Pending'}</span></td>
                          <td className="dpo-remark-cell" style={{ padding: '0.75rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer' }} title={getDpoRemark(reg) || ''} onClick={() => handleViewRemark(getDpoRemark(reg))}>{getDpoRemark(reg) || '-'}</td>
                          <td style={{ padding: '0.75rem' }}><span className={`badge dpo-status-pill ${getSocietyStatus(reg) === 'approved' ? 'bg-success' : getSocietyStatus(reg) === 'rejected' ? 'bg-danger' : 'bg-warning text-dark'}`}>{getDecisionLabel(getSocietyStatus(reg)) || 'Pending'}</span></td>
                          <td className="dpo-remark-cell" style={{ padding: '0.75rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer' }} title={getSocietyRemark(reg) || ''} onClick={() => handleViewRemark(getSocietyRemark(reg))}>{getSocietyRemark(reg) || '-'}</td>
                          <td style={{ padding: '0.75rem' }}>
                            <Button variant="outline-primary" size="sm" className="it-view-button" onClick={() => handleViewDetails(reg)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>View Details</Button><ReviewAttachmentButtons registration={reg} />{' '}
                            <Button variant="outline-success" size="sm" onClick={(e) => { e.stopPropagation(); handleDownloadAllDocuments(reg); }} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>सभी दस्तावेज़ डाउनलोड करें</Button>
                          </td>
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

export default EkalMahilaDetailsIT2026_27;