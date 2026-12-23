import React, { useState, useEffect, useMemo, useRef } from "react";
import { Container, Table, Button, Modal } from "react-bootstrap";

import "../Secretary_login/SecretaryLeftnav.css";
import "./EkalMahilaDetailsSociety2026_27.css";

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
import SocietyHeader from "./SocietyHeader.jsx";
import SocietyLeftNav from "./SocietyLeftNav.jsx";
import SecretaryExcelExport from "../Secretary_login/SecretaryExcelExport.jsx";
import ReviewAttachmentButtons from "../components/ReviewAttachmentButtons.jsx";

const isImageFile = (path) =>
  /\.(jpe?g|png|gif|webp|bmp|svg)(?:[?#].*)?$/i.test(path || "");
const isPdfFile = (path) => /\.pdf(?:[?#].*)?$/i.test(path || "");
const normalizeDistrict = (district) =>
  String(district || "").trim().replace(/\s+/g, " ");
const getDistrictKey = (district) => normalizeDistrict(district).toLowerCase();

const normalizeStatus = (value) => String(value || "").trim().toLowerCase();
const getDpoStatus = (registration) => registration?.dpo_status || registration?.application_step_4?.dpo_status || "";
const getDpoRemark = (registration) => registration?.dpo_remark || registration?.application_step_4?.dpo_remark || "";
const getSocietyStatus = (registration) => registration?.society_status || registration?.application_step_4?.society_status || "";
const getSocietyRemark = (registration) => registration?.society_remark || registration?.application_step_4?.society_remark || "";

const SOCIETY_LIST_ENDPOINT = "director/mahila-registrations/";
const displayValue = (value) => {
  if (value === null || value === undefined || String(value).trim() === "") return "-";
  return value;
};

const EkalMahilaDetailsSociety2026_27 = () => {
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
const [societyStatus, setSocietyStatus] = useState("");
  const [societyRemark, setSocietyRemark] = useState("");
  const societyDocumentInputRef = useRef(null);
  const [savingDecision, setSavingDecision] = useState(false);
  const [decisionMessage, setDecisionMessage] = useState("");
  const [decisionError, setDecisionError] = useState("");
const [activeTab, setActiveTab] = useState('all');

  // Display every record returned by GET. DPO approval is used only to
  // determine which records are eligible for Society decision entry.
  const dpoApprovedRegistrations = useMemo(
    () => registrations.filter(
      (registration) => normalizeStatus(getDpoStatus(registration)) === "approved"
    ),
    [registrations]
  );

  const uniqueDistricts = useMemo(() => {
    const districtsByKey = new Map();
    registrations.forEach((reg) => {
      const district = normalizeDistrict(reg.district);
      const key = getDistrictKey(district);
      if (key && !districtsByKey.has(key)) districtsByKey.set(key, district);
    });
    return [...districtsByKey.values()].sort((a, b) => a.localeCompare(b, "en"));
  }, [registrations]);

  const selectedDistrictKeys = useMemo(
    () => new Set(selectedDistricts.map(getDistrictKey)),
    [selectedDistricts]
  );

  const filteredRegistrations = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    let baseList = registrations;

    if (activeTab === 'all') {
      baseList = registrations;
    } else if (activeTab === 'completed') {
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
    const dpoApproved = dpoApprovedRegistrations;
    const societyReviewed = dpoApproved.filter(
      (reg) => Boolean(String(getSocietyStatus(reg)).trim())
    ).length;
    const societyPending = dpoApproved.length - societyReviewed;
    return {
      total: dpoApproved.length,
      eligible: dpoApproved.length,
      societyPending,
      societyReviewed,
      societyApproved: dpoApproved.filter((reg) => normalizeStatus(getSocietyStatus(reg)) === "approved").length,
      societyRejected: dpoApproved.filter((reg) => normalizeStatus(getSocietyStatus(reg)) === "rejected").length,
    };
  }, [dpoApprovedRegistrations]);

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
        const endpoint = `${SOCIETY_LIST_ENDPOINT}?session=${encodeURIComponent(selectedSession)}`;
        const data = await requestWithSession(endpoint);
        if (data.success !== true || !Array.isArray(data.data)) {
          throw new Error(
            data.message || data.detail || data.error || "Failed to load registrations."
          );
        }
        if (active) setRegistrations(data.data);
      } catch (error) {
        console.error("Failed to fetch Society registrations:", error);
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
    if (societyDocumentInputRef.current) societyDocumentInputRef.current.value = '';
    setSelectedRegistration(registration);
    setSocietyStatus(getSocietyStatus(registration));
    setSocietyRemark(getSocietyRemark(registration));
    setDecisionMessage("");
    setDecisionError("");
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

  const getWordCount = (value) => String(value || "").trim().split(/\s+/).filter(Boolean).length;

  const decisionOptions = [
    { value: "approved", label: "संस्तुति की जाती है" },
    { value: "rejected", label: "अस्वीकृत किया जाता है" },
    { value: "edit", label: "सुधार हेतु वापस किया जाना है" },
  ];

  const getDecisionLabel = (status) =>
    decisionOptions.find((option) => option.value === status)?.label || status || "-";

  const handleSaveSocietyDecision = async () => {
    if (!selectedRegistration?.id) return;
    const words = getWordCount(societyRemark);
    if (!societyStatus) {
      setDecisionError("कृपया आवेदन के संबंध में निर्णय चुनें।");
      return;
    }
    if (words < 10 || words > 250) {
      setDecisionError("टिप्पणी 10 से 250 शब्दों के बीच होनी चाहिए।");
      return;
    }

    try {
      setSavingDecision(true);
      setDecisionError("");
      setDecisionMessage("");
      const endpoint = `${SOCIETY_LIST_ENDPOINT}?session=${encodeURIComponent(selectedSession)}`;
      const decisionPayload = {
        registration_id: selectedRegistration.id,
        society_status: societyStatus,
        society_remark: societyRemark.trim(),
      };
      const attachment = societyDocumentInputRef.current?.files?.[0];
      let requestBody = decisionPayload;
      if (attachment) {
        requestBody = new FormData();
        Object.entries(decisionPayload).forEach(([key, value]) => requestBody.append(key, value));
        requestBody.append("scociety_doc", attachment);
      }
      const response = await requestWithSession(endpoint, {
        method: "PUT",
        body: requestBody,
      });
      if (response?.success === false) {
        throw new Error(response.message || response.detail || "निर्णय सहेजा नहीं जा सका।");
      }

      const refreshed = await requestWithSession(endpoint);
      if (refreshed?.success !== true || !Array.isArray(refreshed.data)) {
        throw new Error(refreshed.message || refreshed.detail || "निर्णय सहेज दिया गया, लेकिन नवीनतम स्थिति लोड नहीं हुई।");
      }
      const updated = refreshed.data.find((item) => Number(item.id) === Number(selectedRegistration.id));
      if (!updated) throw new Error("GET response में अपडेट किया गया आवेदन नहीं मिला।");

      setRegistrations(refreshed.data);
      setSelectedRegistration(updated);
      setSocietyStatus(getSocietyStatus(updated));
      setSocietyRemark(getSocietyRemark(updated));
      if (societyDocumentInputRef.current) societyDocumentInputRef.current.value = '';
      setDecisionMessage("Society का निर्णय सफलतापूर्वक सहेज दिया गया।");
    } catch (error) {
      setDecisionError(error.message || "निर्णय सहेजने में समस्या हुई।");
    } finally {
      setSavingDecision(false);
    }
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
    if (!normalized) return "society-status-empty";
    if (["approved", "recommended", "complete", "completed"].includes(normalized))
      return "society-status-success";
    if (["rejected", "rejected_invalid"].includes(normalized))
      return "society-status-danger";
    if (["returned_for_correction", "pending", "in_review"].includes(normalized))
      return "society-status-warning";
    return "society-status-neutral";
  };

  const renderStatus = (status) => (
    <span className={`society-status-pill ${getStatusClass(status)}`}>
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
      <SocietyLeftNav
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isMobile={isMobile}
        isTablet={isTablet}
      />
      <div className="main-content-dash">
        <SocietyHeader
          toggleSidebar={toggleSidebar}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
        <div className="dashboard-content society-dashboard-content">
          <Container fluid className="dashboard-box society-dashboard-box">
            <div className="society-page-heading">
              <div>
                <span className="society-eyebrow">SOCIETY REVIEW PANEL · {selectedSession}</span>
                <h1>Mahila Registrations</h1>
                <p>GET API से प्राप्त सभी आवेदन यहां दिखाए जाते हैं। Society का निर्णय केवल DPO द्वारा स्वीकृत आवेदनों के लिए दर्ज करें।</p>
              </div>
              <div className="society-toolbar">
                <details className="society-district-filter">
                  <summary>
                    District: {selectedDistrictKeys.size
                      ? `${selectedDistrictKeys.size} selected`
                      : "All Districts"}
                  </summary>
                  <div className="society-district-menu">
                    <div className="society-filter-menu-head">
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
                          <label className="society-district-option" key={districtKey}>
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

            <div className="society-stat-grid">
              <div className="society-stat-card society-stat-total"><span className="society-stat-icon">▦</span><div><small>DPO द्वारा स्वीकृत आवेदन</small><strong>{counts.total}</strong></div></div>
              <div className="society-stat-card"><span className="society-stat-icon">◷</span><div><small>Society निर्णय लंबित</small><strong>{counts.societyPending}</strong></div></div>
              <div className="society-stat-card"><span className="society-stat-icon">✓</span><div><small>Society द्वारा समीक्षा</small><strong>{counts.societyReviewed}</strong></div></div>
              <div className="society-stat-card"><span className="society-stat-icon">★</span><div><small>Society द्वारा स्वीकृत</small><strong>{counts.societyApproved}</strong></div></div>
            </div>

            <div className="society-table-card">
              <div className="society-table-heading">
                <div>
                  <h2>Application Records</h2>
                  <p>Showing {filteredRegistrations.length} of {registrations.length} applications received from GET API</p>
                </div>
                <span className="society-record-count">{filteredRegistrations.length} Records</span>
              </div>

              {loading ? (
                <div className="society-state-panel">
                  <div className="spinner-border text-primary" role="status" />
                  <span>Loading applications...</span>
                </div>
              ) : loadError ? (
                <div className="alert alert-danger m-3" role="alert">{loadError}</div>
              ) : filteredRegistrations.length === 0 ? (
                <div className="society-state-panel">
                  <div className="society-empty-icon">—</div>
                  <strong>No applications found</strong>
                  <span>Only applications approved by DPO are displayed here. Try changing the district filter or search term.</span>
                </div>
              ) : (
                <div className="table-responsive society-table-wrap">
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
                  <Table className="society-registration-table align-middle mb-0">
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
                          <td className="society-row-number">{index + 1}</td>
                          <td><strong className="society-applicant-name">{displayValue(reg.mahila_name || reg.user?.username)}</strong></td>
                          <td>{displayValue(reg.mobile || reg.user?.phone)}</td>
                          <td>{displayValue(reg.adhar_no)}</td>
                          <td>{displayValue(reg.district)}</td>
                          <td>{displayValue(reg.application_step_1?.guardian_name)}</td>
                          <td>{displayValue(reg.application_step_1?.village_ward)}</td>
                          <td>{displayValue(reg.application_step_2?.category)}</td>
                          <td>{displayValue(reg.application_step_4?.business_name || reg.application_step_2?.business)}</td>
                          <td>{displayValue(reg.application_step_4?.project_cost || reg.application_step_2?.application_project_cost)}</td>
                          <td>{renderStatus("Complete")}</td>
                          <td>{renderStatus(getDecisionLabel(getDpoStatus(reg)))}</td>
<td className="society-remark-cell" title={getDpoRemark(reg) || "-"} onClick={() => handleViewRemark(getDpoRemark(reg))}>{displayValue(getDpoRemark(reg))}</td>
<td>{getSocietyStatus(reg) ? renderStatus(getDecisionLabel(getSocietyStatus(reg))) : renderStatus("Pending")}</td>
<td className="society-remark-cell" title={getSocietyRemark(reg) || "-"} onClick={() => handleViewRemark(getSocietyRemark(reg))}>{displayValue(getSocietyRemark(reg))}</td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              className="society-view-button"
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
        className="application-preview-print-modal society-preview-modal"
        dialogClassName="application-preview-secretary society-preview-dialog"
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
            <>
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
            {normalizeStatus(getDpoStatus(selectedRegistration)) === "approved" && (
              <section className="society-decision-panel">
                <div className="society-decision-heading">
                  <span className="society-decision-step">SOC</span>
                  <div><h3>आवेदन के संबंध में Society का निर्णय</h3><p>DPO द्वारा स्वीकृत पूर्ण आवेदन का परीक्षण करके अपना निर्णय और टिप्पणी दर्ज करें।</p></div>
                </div>
                <div className="society-decision-form">
                  <label htmlFor="society-decision-status">निर्णय चुनें <span>*</span></label>
                  <select id="society-decision-status" className="form-select" value={societyStatus} onChange={(event) => { setSocietyStatus(event.target.value); setDecisionError(""); setDecisionMessage(""); }}>
                    <option value="">निर्णय चुनें</option>
                    {decisionOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                  <label className="form-label mt-3" htmlFor="society-decision-document">सहायक दस्तावेज़ संलग्न करें (वैकल्पिक)</label>
                  <input
                    ref={societyDocumentInputRef}
                    id="society-decision-document"
                    className="form-control"
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={() => { setDecisionError(""); setDecisionMessage(""); }}
                  />
                  <div className="society-remark-label-row"><label htmlFor="society-decision-remark">निर्णय के संबंध में टिप्पणी दर्ज करें <span>*</span></label><small>{getWordCount(societyRemark)} / 250 शब्द</small></div>
                  <textarea id="society-decision-remark" className="form-control society-decision-textarea" rows={5} value={societyRemark} maxLength={4000} onChange={(event) => { setSocietyRemark(event.target.value); setDecisionError(""); setDecisionMessage(""); }} placeholder="निर्णय के समर्थन में विस्तृत टिप्पणी लिखें (10 से 250 शब्द)..." />
                  <div className={`society-live-validation ${getWordCount(societyRemark) >= 10 && getWordCount(societyRemark) <= 250 ? "is-valid" : "is-invalid"}`}>
                    {getWordCount(societyRemark) < 10 ? `कम से कम ${10 - getWordCount(societyRemark)} शब्द और लिखें।` : getWordCount(societyRemark) > 250 ? `${getWordCount(societyRemark) - 250} शब्द कम करें।` : "टिप्पणी की शब्द सीमा सही है।"}
                  </div>
                  {decisionError && <div className="alert alert-danger py-2 mt-3 mb-0">{decisionError}</div>}
                  {decisionMessage && <div className="alert alert-success py-2 mt-3 mb-0">{decisionMessage}</div>}
                  <div className="society-decision-actions"><Button variant="primary" onClick={handleSaveSocietyDecision} disabled={savingDecision || !societyStatus || getWordCount(societyRemark) < 10 || getWordCount(societyRemark) > 250}>{savingDecision ? "सहेजा जा रहा है..." : "निर्णय सहेजें"}</Button></div>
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
        <Modal show={showRemarkModal} onHide={() => setShowRemarkModal(false)} size="lg" centered className="application-preview-print-modal society-preview-modal" dialogClassName="application-preview-secretary society-preview-dialog">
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

export default EkalMahilaDetailsSociety2026_27;
