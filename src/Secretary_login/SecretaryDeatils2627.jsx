import React, { useState, useEffect, useMemo } from "react";
import { Container, Table, Button, Modal } from "react-bootstrap";

import "../Secretary_login/SecretaryLeftnav.css";
import SecretaryHeader from "./SecretaryHeader.jsx";
import SecretaryLeftNav from "./SecretaryLeftNav.jsx";
import { useAuth } from "../context/AuthContext";


const SecretaryDeatils2627 = () => {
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
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const { fetchMahilaRegistrations } = useAuth();

  const uniqueDistricts = useMemo(() => {
    const set = new Set();
    registrations.forEach((reg) => {
      if (reg.district) set.add(reg.district);
    });
    return [...set].sort();
  }, [registrations]);

  const [selectedDistricts, setSelectedDistricts] = useState([]);

  const filteredRegistrations = useMemo(() => {
    if (selectedDistricts.length === 0) return registrations;
    return registrations.filter((reg) => selectedDistricts.includes(reg.district));
  }, [registrations, selectedDistricts]);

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
        const response = await fetchMahilaRegistrations();
        if (response.success && response.data) {
          setRegistrations(response.data);
          setTotalCount(response.count || response.data.length);
        }
      } catch (error) {
        console.error('Failed to fetch registrations:', error);
      } finally {
        setLoading(false);
      }
    };

    loadRegistrations();
  }, [fetchMahilaRegistrations]);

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
    return badges[status] || 'bg-secondary';
  };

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
              <div className="d-flex justify-content-between align-items-start mb-3 gap-3">
                <div>
                  <h4>Mahila Registrations</h4>
                  <span className="badge bg-primary fs-6">Total: {filteredRegistrations.length}</span>
                </div>
                <div className="district-filter">
                  <label className="form-label mb-2 d-block">Filter by District</label>
                  <div className="district-tags d-flex flex-wrap gap-2">
                    {uniqueDistricts.map((district) => (
                      <button
                        key={district}
                        type="button"
                        className={`btn btn-sm ${selectedDistricts.includes(district) ? 'btn-primary' : 'btn-outline-secondary'} btn-check-district`}
                        onClick={() => {
                          if (selectedDistricts.includes(district)) {
                            setSelectedDistricts(selectedDistricts.filter((d) => d !== district));
                          } else {
                            setSelectedDistricts([...selectedDistricts, district]);
                          }
                        }}
                      >
                        {district}
                      </button>
                    ))}
                  </div>
                  {selectedDistricts.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger mt-2"
                      onClick={() => setSelectedDistricts([])}
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </div>
             
             {loading ? (
               <div className="text-center py-5">
                 <div className="spinner-border text-primary" role="status">
                   <span className="visually-hidden">Loading...</span>
                 </div>
               </div>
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
                        <th>District</th>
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
                         <td>{reg.district || '-'}</td>
                         <td>
                           <span className={`badge ${getStatusBadge(reg.application_step_1?.status)}`}>
                             {reg.application_step_1?.status || 'N/A'}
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

       <Modal show={showModal} onHide={() => setShowModal(false)} size="xl" centered>
         <Modal.Header closeButton>
           <Modal.Title>Registration Details - {selectedRegistration?.mahila_name || 'N/A'}</Modal.Title>
         </Modal.Header>
         <Modal.Body>
           {selectedRegistration && (
             <div className="table-responsive">
               <Table striped bordered hover className="align-middle">
                 <thead className="table-light">
                   <tr>
                     <th>Field</th>
                     <th>Value</th>
                   </tr>
                 </thead>
                 <tbody>
                   <tr><td><strong>Registration ID</strong></td><td>{selectedRegistration.id}</td></tr>
                   <tr><td><strong>Mahila Name</strong></td><td>{selectedRegistration.mahila_name}</td></tr>
                   <tr><td><strong>Mobile</strong></td><td>{selectedRegistration.mobile}</td></tr>
                   <tr><td><strong>Aadhar No</strong></td><td>{selectedRegistration.adhar_no}</td></tr>
                   <tr><td><strong>District</strong></td><td>{selectedRegistration.district}</td></tr>
                   <tr><td><strong>Scheme</strong></td><td>{selectedRegistration.scheme_name}</td></tr>
                   <tr><td><strong>Created At</strong></td><td>{formatDate(selectedRegistration.created_at)}</td></tr>
                   
                   <tr className="table-secondary"><td colSpan="2"><strong>Step 1 - Basic Details</strong></td></tr>
                   <tr><td>Status</td><td><span className={`badge ${getStatusBadge(selectedRegistration.application_step_1?.status)}`}>{selectedRegistration.application_step_1?.status}</span></td></tr>
                   <tr><td>Guardian Name</td><td>{selectedRegistration.application_step_1?.guardian_name || '-'}</td></tr>
                   <tr><td>Mother Name</td><td>{selectedRegistration.application_step_1?.mother_name || '-'}</td></tr>
                   <tr><td>Village/Ward</td><td>{selectedRegistration.application_step_1?.village_ward || '-'}</td></tr>
                   <tr><td>Development Project</td><td>{selectedRegistration.application_step_1?.development_project || '-'}</td></tr>
                   <tr><td>Birth Date</td><td>{formatDate(selectedRegistration.application_step_1?.birth_date)}</td></tr>
                   
                   <tr className="table-secondary"><td colSpan="2"><strong>Step 2 - Financial Details</strong></td></tr>
                   <tr><td>Status</td><td><span className={`badge ${getStatusBadge(selectedRegistration.application_step_2?.status)}`}>{selectedRegistration.application_step_2?.status}</span></td></tr>
                   <tr><td>Category</td><td>{selectedRegistration.application_step_2?.category || '-'}</td></tr>
                   <tr><td>Family Income</td><td>{selectedRegistration.application_step_2?.family_income || '-'}</td></tr>
                   <tr><td>Permanent Address Proof Number</td><td>{selectedRegistration.application_step_2?.perman_add_proof ?? selectedRegistration.application_step_2?.permanent_address_proof ?? '-'}</td></tr>
                   <tr><td>Certificate Issue Date</td><td>{formatDate(selectedRegistration.application_step_2?.certifi_issue_date || selectedRegistration.application_step_2?.certificate_issue_date)}</td></tr>
                   <tr><td>Pension Details</td><td>{selectedRegistration.application_step_2?.pension_details || '-'}</td></tr>
                   <tr><td>Business</td><td>{selectedRegistration.application_step_2?.business || '-'}</td></tr>
                   
                   <tr className="table-secondary"><td colSpan="2"><strong>Step 3 - Documents</strong></td></tr>
                   <tr><td>Status</td><td><span className={`badge ${getStatusBadge(selectedRegistration.application_step_3?.status)}`}>{selectedRegistration.application_step_3?.status}</span></td></tr>
                   <tr><td>Photo</td><td>{selectedRegistration.application_step_3?.photo ? 'Uploaded' : 'Not Uploaded'}</td></tr>
                   <tr><td>Domicile Proof</td><td>{selectedRegistration.application_step_3?.domicile_proof ? 'Uploaded' : 'Not Uploaded'}</td></tr>
                   <tr><td>Birth Proof</td><td>{selectedRegistration.application_step_3?.birth_proof ? 'Uploaded' : 'Not Uploaded'}</td></tr>
                   <tr><td>Category Proof</td><td>{selectedRegistration.application_step_3?.category_proof ? 'Uploaded' : 'Not Uploaded'}</td></tr>
                   <tr><td>Income Proof</td><td>{selectedRegistration.application_step_3?.income_proof ? 'Uploaded' : 'Not Uploaded'}</td></tr>
                   
                   <tr className="table-secondary"><td colSpan="2"><strong>Step 4 - Project Details</strong></td></tr>
                   <tr><td>Status</td><td><span className={`badge ${getStatusBadge(selectedRegistration.application_step_4?.status)}`}>{selectedRegistration.application_step_4?.status}</span></td></tr>
                   <tr><td>Business Name</td><td>{selectedRegistration.application_step_4?.business_name || '-'}</td></tr>
                   <tr><td>Business District</td><td>{selectedRegistration.application_step_4?.business_district || '-'}</td></tr>
                   <tr><td>Business Block</td><td>{selectedRegistration.application_step_4?.business_block || '-'}</td></tr>
                   <tr><td>Project Cost</td><td>{selectedRegistration.application_step_4?.project_cost || '-'}</td></tr>
                   <tr><td>Support Amount</td><td>{selectedRegistration.application_step_4?.support_amount || '-'}</td></tr>
                 </tbody>
               </Table>
             </div>
           )}
         </Modal.Body>
         <Modal.Footer>
           <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
         </Modal.Footer>
       </Modal>
     </div>
   );
 };

export default SecretaryDeatils2627;