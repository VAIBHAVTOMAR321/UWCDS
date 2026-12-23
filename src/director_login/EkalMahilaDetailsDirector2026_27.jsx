import React, { useState, useEffect, useMemo } from "react";
import { Container, Table, Button, Modal } from "react-bootstrap";

import "../Secretary_login/SecretaryLeftnav.css";
import "./EkalMahilaDetailsDirector2026_27.css";

import { requestWithSession } from "../services/authApi.js";
import {
  getApplicationFileName,
  resolveApplicationFileUrl,
} from "../utils/applicationDisplay.js";
import { getSelectedApplicationSession } from "../utils/applicationSession.js";
import {
  formatApplicationPreviewValue,
  getApplicationPreviewLabel,
  getApplicationPreviewSections,
} from "../utils/applicationPreviewData.js";
import { printApplicationPreview } from "../utils/applicationPreviewPrint.js";
import { getDocumentEntries } from "../utils/applicationDisplay.js";
import JSZip from "jszip";
import "../styles/application-preview.css";
import DirectoredHeader from "./DirectoredHeader.jsx";
import DirectoredLeftnav from "./DirectoredLeftnav.jsx";
import SecretaryExcelExport from "../Secretary_login/SecretaryExcelExport.jsx";
import ReviewAttachmentButtons from "../components/ReviewAttachmentButtons.jsx";

const isImageFile = (path) =>
  /\.(jpe?g|png|gif|webp|bmp|svg)(?:[?#].*)?$/i.test(path || "");
const isPdfFile = (path) => /\.pdf(?:[?#].*)?$/i.test(path || "");
const normalizeDistrict = (district) =>
  String(district || "").trim().replace(/\s+/g, " ");
const getDistrictKey = (district) => normalizeDistrict(district).toLowerCase();

const normalizeStatus = (value) => String(value || "").trim().toLowerCase();
const getDpoStatus = (registration) => registration?.dpo_status || registration?.application_step_4?.dpo_status || '';
const getDpoRemark = (registration) => registration?.dpo_remark || registration?.application_step_4?.dpo_remark || '';
const getSocietyStatus = (registration) => registration?.society_status || registration?.application_step_4?.society_status || '';
const getSocietyRemark = (registration) => registration?.society_remark || registration?.application_step_4?.society_remark || '';
const isFormComplete = (registration) => {
  const status = normalizeStatus(
    registration?.application_step_4?.status ||
      registration?.application_step_3?.status ||
      registration?.application_step_2?.status ||
      registration?.application_step_1?.status ||
      registration?.form_status ||
      registration?.status
  );
  return status === "complete" || status === "completed";
};

const displayValue = (value) => {
  if (value === null || value === undefined || String(value).trim() === "") return "-";
  return value;
};

const EkalMahilaDetailsDirector2026_27 = () => {
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [registrations, setRegistrations] = useState([]);
  const [selectedSession] = useState(getSelectedApplicationSession);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
const [selectedRegistration, setSelectedRegistration] = useState(null);
const [showModal, setShowModal] = useState(false);
const [showRemarkModal, setShowRemarkModal] = useState(false);
const [remarkContent, setRemarkContent] = useState('');
const [selectedDistricts, setSelectedDistricts] = useState([]);
const [activeTab, setActiveTab] = useState('completed');

  // Only complete applications are included in this director view.
  const completeRegistrations = useMemo(
    () => registrations.filter(isFormComplete),
    [registrations]
  );

  const uniqueDistricts = useMemo(() => {
    const districtsByKey = new Map();
    completeRegistrations.forEach((reg) => {
      const district = normalizeDistrict(reg.district);
      const key = getDistrictKey(district);
      if (key && !districtsByKey.has(key)) districtsByKey.set(key, district);
    });
    return [...districtsByKey.values()].sort((a, b) => a.localeCompare(b, "en"));
  }, [completeRegistrations]);

  const selectedDistrictKeys = useMemo(
    () => new Set(selectedDistricts.map(getDistrictKey)),
    [selectedDistricts]
  );

  const filteredRegistrations = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    let baseList = registrations;

    if (activeTab === 'completed') {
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

    return baseList.filter((reg) => {
      const matchesDistrict =
        selectedDistrictKeys.size === 0 ||
        selectedDistrictKeys.has(getDistrictKey(reg.district));
      const searchable = [
        reg.mahila_name,
        reg.user?.username,
        reg.mobile,
        reg.user?.phone,
        reg.adhar_no,
        reg.district,
        reg.application_step_1?.guardian_name,
        reg.application_step_1?.village_ward,
        reg.application_step_2?.category,
        reg.application_step_4?.business_name,
        reg.application_step_2?.business,
        reg.id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesDistrict && (!query || searchable.includes(query));
    });
  }, [registrations, selectedDistrictKeys, searchTerm, activeTab]);

  const counts = useMemo(() => {
    const total = completeRegistrations.length;
    const dpoPending = completeRegistrations.filter(
      (reg) => !getDpoStatus(reg)
    ).length;
    const societyReviewed = completeRegistrations.filter(
      (reg) => Boolean(String(getSocietyStatus(reg) || "").trim())
    ).length;
    const societyPending = completeRegistrations.filter(
      (reg) => Boolean(String(getDpoStatus(reg) || "").trim()) && !String(getSocietyStatus(reg) || "").trim()
    ).length;
    const dpoReviewed = completeRegistrations.filter(
      (reg) => Boolean(String(getDpoStatus(reg) || "").trim())
    ).length;
    return { total, dpoPending, dpoReviewed, societyPending, societyReviewed };
  }, [completeRegistrations]);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    let active = true;
    const loadRegistrations = async () => {
      try {
        setLoading(true);
        setLoadError("");
        const data = await requestWithSession(
          `director/mahila-registrations?session=${encodeURIComponent(selectedSession)}`
        );
        if (data.success !== true || !Array.isArray(data.data)) {
          throw new Error(
            data.message || data.detail || data.error || "Failed to load registrations."
          );
        }
        if (active) setRegistrations(data.data);
      } catch (error) {
        console.error("Failed to fetch registrations:", error);
        if (active) setLoadError(error.message || "Failed to load registrations.");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadRegistrations();
    return () => {
      active = false;
    };
  }, [selectedSession]);

  const toggleSidebar = () => setSidebarOpen((open) => !open);

  const handleViewDetails = (registration) => {
    setSelectedRegistration(registration);
    setShowModal(true);
  };

  const handleDownloadAllDocuments = async (registration) => {
    const entries = getDocumentEntries(registration);
    if (entries.length === 0) {
      window.alert("इस आवेदन के लिए कोई दस्तावेज उपलब्ध नहीं है।");
      return;
    }
    const zip = new JSZip();
    const folderName = String(registration.mahila_name || registration.user?.username || "applicant").replace(/[^a-zA-Z0-9_\-]/g, "_");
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
          const dotIdx = fileName.lastIndexOf(".");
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
      const content = await zip.generateAsync({ type: "blob" });
      const downloadUrl = URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `${folderName}_documents.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Failed to download documents:", error);
      window.alert("दस्तावेज डाउनलोड करने में समस्या हुई।");
    }
  };

  const handleViewRemark = (remark) => {
    setRemarkContent(remark || '');
    setShowRemarkModal(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return Number.isNaN(date.getTime())
      ? dateString
      : date.toLocaleDateString("en-IN", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
  };

  const getStatusClass = (status) => {
    const normalized = normalizeStatus(status);
    if (!normalized) return "director-status-empty";
    if (["approved", "recommended", "complete", "completed"].includes(normalized))
      return "director-status-success";
    if (["rejected", "rejected_invalid"].includes(normalized))
      return "director-status-danger";
    if (["returned_for_correction", "pending", "in_review"].includes(normalized))
      return "director-status-warning";
    return "director-status-neutral";
  };

  const renderStatus = (status) => (
    <span className={`director-status-pill ${getStatusClass(status)}`}>
      {displayValue(status)}
    </span>
  );

  const renderDocument = (field, path) => {
    const url = resolveApplicationFileUrl(path);
    if (!url) return "-";
    return (
      <div className="application-preview-file">
        <a href={url} target="_blank" rel="noopener noreferrer">
          {getApplicationFileName(path)}
        </a>
        {isImageFile(path) && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${getApplicationPreviewLabel(field)} open`}
          >
            <img
              src={url}
              alt={getApplicationFileName(path)}
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          </a>
        )}
        {isPdfFile(path) && (
          <span className="application-preview-number">PDF document</span>
        )}
      </div>
    );
  };

  const renderSection = ({ title, rows }, index) => (
    <section className="application-preview-group" key={title}>
      <h3>
        <span>{String(index + 1).padStart(2, "0")}</span>
        {title}
      </h3>
      {rows.length ? (
        <div className="application-preview-grid">
          {rows.map(({ key, label, value, file }) => (
            <div className="application-preview-item" key={`${title}-${key}`}>
              <span className="application-preview-item-label">{label}</span>
              <div className="application-preview-item-value">
                {file && typeof value === "string"
                  ? renderDocument(key, value)
                  : formatApplicationPreviewValue(value)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="application-preview-empty">No details have been entered in this section.</p>
      )}
    </section>
  );

  const renderApplicantPhoto = (registration) => {
    const path = registration?.application_step_3?.photo || "";
    const url = resolveApplicationFileUrl(path);
    if (url && isImageFile(path)) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open applicant photo">
          <img
            src={url}
            alt={`${registration.mahila_name || "Applicant"} photo`}
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        </a>
      );
    }
    if (url) {
      return <a href={url} target="_blank" rel="noopener noreferrer">View photo document</a>;
    }
    return <span>Applicant photo</span>;
  };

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
        <div className="dashboard-content director-dashboard-content">
          <Container fluid className="dashboard-box director-dashboard-box">
            <div className="director-page-heading">
              <div>
                <span className="director-eyebrow">APPLICATION MANAGEMENT</span>
                <h1>Completed Applications</h1>
                <p>Review completed applications and track DPO and Society decisions.</p>
              </div>
              <div className="director-toolbar">
                <details className="director-district-filter">
                  <summary>
                    District: {selectedDistrictKeys.size
                      ? `${selectedDistrictKeys.size} selected`
                      : "All Districts"}
                  </summary>
                  <div className="director-district-menu">
                    <div className="director-filter-menu-head">
                      <strong>Filter by district</strong>
                      <button
                        type="button"
                        onClick={() => setSelectedDistricts([])}
                        disabled={selectedDistrictKeys.size === 0}
                      >
                        Clear
                      </button>
                    </div>
                    {uniqueDistricts.length ? (
                      uniqueDistricts.map((district) => {
                        const districtKey = getDistrictKey(district);
                        return (
                          <label className="director-district-option" key={districtKey}>
                            <input
                              type="checkbox"
                              checked={selectedDistrictKeys.has(districtKey)}
                              onChange={() =>
                                setSelectedDistricts((current) =>
                                  current.some((item) => getDistrictKey(item) === districtKey)
                                    ? current.filter((item) => getDistrictKey(item) !== districtKey)
                                    : [...current, district]
                                )
                              }
                            />
                            <span>{district}</span>
                          </label>
                        );
                      })
                    ) : (
                      <span className="text-muted small">No districts available</span>
                    )}
                  </div>
                </details>
                <SecretaryExcelExport registrations={filteredRegistrations} />
              </div>
            </div>

            <div className="director-summary-grid">
              <div className="director-summary-card director-card-dpo-pending">
                <span className="director-summary-icon">D</span>
                <div><span className="director-summary-label">DPO Pending</span><strong>{counts.dpoPending}</strong></div>
              </div>
              <div className="director-summary-card director-card-reviewed">
                <span className="director-summary-icon">✓</span>
                <div><span className="director-summary-label">DPO Reviewed</span><strong>{counts.dpoReviewed}</strong></div>
              </div>
              <div className="director-summary-card director-card-society-pending">
                <span className="director-summary-icon">S</span>
                <div><span className="director-summary-label">Society Pending</span><strong>{counts.societyPending}</strong></div>
              </div>
              <div className="director-summary-card director-card-society-reviewed">
                <span className="director-summary-icon">✓</span>
                <div><span className="director-summary-label">Society Reviewed</span><strong>{counts.societyReviewed}</strong></div>
              </div>
            </div>

            <div className="director-table-panel">
              <div className="director-tab-nav" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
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
              <div className="director-table-heading">
                <div>
                  <h2>Application Records</h2>
                  <p>Showing {filteredRegistrations.length} of {completeRegistrations.length} completed applications</p>
                </div>
                <span className="director-record-count">{filteredRegistrations.length} Records</span>
              </div>

              {loading ? (
                <div className="director-state-panel">
                  <div className="spinner-border text-primary" role="status" />
                  <span>Loading completed applications...</span>
                </div>
              ) : loadError ? (
                <div className="alert alert-danger m-3" role="alert">{loadError}</div>
              ) : filteredRegistrations.length === 0 ? (
                <div className="director-state-panel">
                  <div className="director-empty-icon">—</div>
                  <strong>No completed applications found</strong>
                  <span>Try changing the district filter or search term.</span>
                </div>
              ) : (
                <div className="table-responsive director-table-wrap">
                  <Table className="director-applications-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Applicant</th>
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
                          <td className="director-row-number">{index + 1}</td>
                          <td><strong className="director-applicant-name">{displayValue(reg.mahila_name || reg.user?.username)}</strong></td>
                          <td>{displayValue(reg.mobile || reg.user?.phone)}</td>
                          <td>{displayValue(reg.adhar_no)}</td>
                          <td>{displayValue(reg.district)}</td>
                          <td>{displayValue(reg.application_step_1?.guardian_name)}</td>
                          <td>{displayValue(reg.application_step_1?.village_ward)}</td>
                          <td>{displayValue(reg.application_step_2?.category)}</td>
                          <td>{displayValue(reg.application_step_4?.business_name || reg.application_step_2?.business)}</td>
                          <td>{displayValue(reg.application_step_4?.project_cost || reg.application_step_2?.application_project_cost)}</td>
                          <td>{renderStatus("Complete")}</td>
<td>{renderStatus(getDpoStatus(reg))}</td>
<td className="director-remark-cell" title={getDpoRemark(reg) || "-"} onClick={() => handleViewRemark(getDpoRemark(reg))}>{displayValue(getDpoRemark(reg))}</td>
<td>{renderStatus(getSocietyStatus(reg))}</td>
<td className="director-remark-cell" title={getSocietyRemark(reg) || "-"} onClick={() => handleViewRemark(getSocietyRemark(reg))}>{displayValue(getSocietyRemark(reg))}</td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              className="director-view-button"
                              onClick={() => handleViewDetails(reg)}
                            >
                              View Details
                            </Button>
                            <ReviewAttachmentButtons registration={reg} />{' '}
                            <Button variant="outline-success" size="sm" onClick={(e) => { e.stopPropagation(); handleDownloadAllDocuments(reg); }}>सभी दस्तावेज़ डाउनलोड करें</Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </div>
          </Container>
        </div>
      </div>

      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        size="xl"
        centered
        scrollable
        className="application-preview-print-modal director-preview-modal"
        dialogClassName="application-preview-secretary director-preview-dialog"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            Application Details - {selectedRegistration?.mahila_name || "Applicant"}
          </Modal.Title>
          <Button
            variant="primary"
            className="application-preview-download"
            onClick={(event) =>
              printApplicationPreview(event.currentTarget.closest(".application-preview-print-modal"))
                .catch((error) => window.alert(error.message))
            }
            disabled={!selectedRegistration}
          >
            Download / Print
          </Button>
        </Modal.Header>
        <Modal.Body>
          {selectedRegistration && (
            <article className="application-preview-sheet">
              <header className="application-preview-hero">
                <div className="application-preview-photo">
                  {renderApplicantPhoto(selectedRegistration)}
                </div>
                <div className="application-preview-identity">
                  <p className="section-kicker">APPLICATION PREVIEW</p>
                  <h3>{selectedRegistration.mahila_name || selectedRegistration.user?.username || "Applicant"}</h3>
                  <p>{selectedRegistration.scheme_name || "Chief Minister Ekal Mahila Swarojgar Yojana"}</p>
                  <p>{[
                    selectedRegistration.mobile || selectedRegistration.user?.phone,
                    selectedRegistration.district,
                  ].filter(Boolean).join(" · ")}</p>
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
        <Modal show={showRemarkModal} onHide={() => setShowRemarkModal(false)} size="lg" centered className="application-preview-print-modal director-preview-modal" dialogClassName="application-preview-secretary director-preview-dialog">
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

export default EkalMahilaDetailsDirector2026_27;
