'use client';

import React, { useState, useEffect } from 'react';
import {
  Users,
  Wrench,
  Package,
  CheckCircle,
  XCircle,
  Clock,
  Plus,
  Trash2,
  MapPin,
  ExternalLink,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

export default function AdminConsole() {
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks', 'recruitment', 'cms'

  const [requests, setRequests] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [services, setServices] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);

  // CMS Form States
  const [newService, setNewService] = useState({ title: '', category: 'Security & Surveillance', description: '' });
  const [newBrand, setNewBrand] = useState({ name: '', category: 'CCTV & Security', logoUrl: '' });
  const [newProduct, setNewProduct] = useState({ name: '', category: 'CCTV Cameras', brand: 'Hikvision', price: '', specs: '', imageUrl: '' });

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const [resReq, resEmp, resSrv, resBr, resProd] = await Promise.all([
        fetch('/api/service-requests').then((r) => r.json()).catch(() => ({ requests: [] })),
        fetch('/api/employee/applications').then((r) => r.json()).catch(() => ({ applications: [] })),
        fetch('/api/cms/services').then((r) => r.json()).catch(() => ({ services: [] })),
        fetch('/api/cms/brands').then((r) => r.json()).catch(() => ({ brands: [] })),
        fetch('/api/cms/products').then((r) => r.json()).catch(() => ({ products: [] })),
      ]);

      if (resReq.requests) setRequests(resReq.requests);
      if (resEmp.applications) setCandidates(resEmp.applications);
      if (resSrv.services) setServices(resSrv.services);
      if (resBr.brands) setBrands(resBr.brands);
      if (resProd.products) setProducts(resProd.products);
    } catch (err) {
      console.error('Admin data load error:', err);
    }
  };

  // 1. HR Update
  const handleUpdateCandidate = async (id, status, notes) => {
    await fetch('/api/employee/applications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, interviewNotes: notes }),
    });
    loadAllData();
  };

  // 2. Task Dispatch
  const handleAssignTask = async (taskId, employeeId, employeeName) => {
    await fetch('/api/service-requests', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskId, assignedTo: employeeId, assignedEmployeeName: employeeName, status: 'Assigned' }),
    });
    loadAllData();
  };

  // 3. CMS Handlers
  const handleAddService = async (e) => {
    e.preventDefault();
    await fetch('/api/cms/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newService),
    });
    setNewService({ title: '', category: 'Security & Surveillance', description: '' });
    loadAllData();
  };

  const handleDeleteService = async (id) => {
    await fetch(`/api/cms/services?id=${id}`, { method: 'DELETE' });
    loadAllData();
  };

  const handleAddBrand = async (e) => {
    e.preventDefault();
    await fetch('/api/cms/brands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBrand),
    });
    setNewBrand({ name: '', category: 'CCTV & Security', logoUrl: '' });
    loadAllData();
  };

  const handleDeleteBrand = async (id) => {
    await fetch(`/api/cms/brands?id=${id}`, { method: 'DELETE' });
    loadAllData();
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    await fetch('/api/cms/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct),
    });
    setNewProduct({ name: '', category: 'CCTV Cameras', brand: 'Hikvision', price: '', specs: '', imageUrl: '' });
    loadAllData();
  };

  const handleDeleteProduct = async (id) => {
    await fetch(`/api/cms/products?id=${id}`, { method: 'DELETE' });
    loadAllData();
  };

  const onboardedEmployees = candidates.filter((c) => c.status === 'Approved & Onboarded');

  return (
    <div className="admin-console-wrapper">
      {/* Navigation Pills */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div className="btn-group shadow-sm rounded-pill p-1 bg-white border">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`btn btn-sm rounded-pill px-3 fw-semibold ${activeTab === 'tasks' ? 'btn-success' : 'btn-light'}`}
          >
            <Wrench size={15} className="me-1" /> Service Tickets &amp; Dispatch ({requests.length})
          </button>
          <button
            onClick={() => setActiveTab('recruitment')}
            className={`btn btn-sm rounded-pill px-3 fw-semibold ${activeTab === 'recruitment' ? 'btn-success' : 'btn-light'}`}
          >
            <Users size={15} className="me-1" /> Staff Recruitment &amp; KYC ({candidates.length})
          </button>
          <button
            onClick={() => setActiveTab('cms')}
            className={`btn btn-sm rounded-pill px-3 fw-semibold ${activeTab === 'cms' ? 'btn-success' : 'btn-light'}`}
          >
            <Package size={15} className="me-1" /> Dynamic Website CMS
          </button>
        </div>

        <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill small">
          Active Technicians: {onboardedEmployees.length}
        </span>
      </div>

      {/* TAB 1: TASK DISPATCH CONSOLE */}
      {activeTab === 'tasks' && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h3 className="h6 fw-bold text-dark mb-3">Client Service Requests &amp; Field Dispatch</h3>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Ticket</th>
                  <th>Client</th>
                  <th>Category &amp; Service</th>
                  <th>Problem Details</th>
                  <th>GPS Location</th>
                  <th>Status</th>
                  <th>Assign Field Technician</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td><span className="badge bg-dark">{req.id}</span></td>
                    <td>
                      <strong className="d-block small">{req.fullName}</strong>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>{req.phone}</span>
                    </td>
                    <td>
                      <span className="badge bg-success-subtle text-success d-block mb-1">{req.serviceCategory}</span>
                      <small className="fw-semibold text-dark">{req.serviceType}</small>
                    </td>
                    <td style={{ maxWidth: '240px' }}>
                      <small className="text-secondary d-block">{req.problemDescription}</small>
                      {req.photos && req.photos.length > 0 && (
                        <span className="badge bg-light text-secondary border mt-1" style={{ fontSize: '0.7rem' }}>
                          📷 {req.photos.length} Photo(s) Attached
                        </span>
                      )}
                    </td>
                    <td>
                      {req.location && req.location.latitude ? (
                        <a
                          href={`https://www.google.com/maps?q=${req.location.latitude},${req.location.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline-primary btn-sm rounded-pill d-inline-flex align-items-center gap-1"
                          style={{ fontSize: '0.75rem' }}
                        >
                          <MapPin size={12} /> Map <ExternalLink size={11} />
                        </a>
                      ) : (
                        <span className="text-muted small">None</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${req.status === 'Completed' ? 'bg-success' : req.status === 'Assigned' ? 'bg-info text-dark' : 'bg-warning text-dark'}`}>
                        {req.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        value={req.assignedTo || ''}
                        onChange={(e) => {
                          const emp = onboardedEmployees.find((x) => x.id === e.target.value);
                          if (emp) handleAssignTask(req.id, emp.id, emp.fullName);
                        }}
                      >
                        <option value="">-- Assign Tech --</option>
                        {onboardedEmployees.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.fullName} ({emp.city})
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: RECRUITMENT & PAN / AADHAAR KYC */}
      {activeTab === 'recruitment' && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h3 className="h6 fw-bold text-dark mb-3">Applicant Verification &amp; Staff Recruitment (PAN &amp; Aadhaar)</h3>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>App ID</th>
                  <th>Candidate</th>
                  <th>PAN &amp; Aadhaar Details</th>
                  <th>Role &amp; Experience</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((cand) => (
                  <tr key={cand.id}>
                    <td><span className="badge bg-secondary">{cand.applicationId}</span></td>
                    <td>
                      <strong className="d-block small">{cand.fullName}</strong>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>{cand.email} | {cand.phone}</span>
                    </td>
                    <td>
                      <div className="small"><strong>PAN:</strong> <span className="text-uppercase badge bg-light text-dark border ms-1">{cand.panNumber}</span></div>
                      <div className="small mt-1"><strong>Aadhaar:</strong> <span className="badge bg-light text-dark border ms-1">{cand.aadhaarNumber}</span></div>
                    </td>
                    <td>
                      <strong className="d-block small">{cand.roleApplied}</strong>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>{cand.qualification} &middot; {cand.experience}</span>
                    </td>
                    <td>
                      <span className={`badge ${cand.status === 'Approved & Onboarded' ? 'bg-success' : cand.status === 'Rejected' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                        {cand.status}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          onClick={() => handleUpdateCandidate(cand.id, 'Approved & Onboarded', 'Approved. Login credentials enabled.')}
                          className="btn btn-outline-success btn-sm rounded-pill"
                          title="Approve & Enable Login"
                        >
                          <CheckCircle size={14} />
                        </button>
                        <button
                          onClick={() => handleUpdateCandidate(cand.id, 'Interview Scheduled', 'Interview scheduled for upcoming Friday.')}
                          className="btn btn-outline-warning btn-sm rounded-pill text-dark"
                          title="Schedule Interview"
                        >
                          <Clock size={14} />
                        </button>
                        <button
                          onClick={() => handleUpdateCandidate(cand.id, 'Rejected', 'Application does not meet requirements.')}
                          className="btn btn-outline-danger btn-sm rounded-pill"
                          title="Reject"
                        >
                          <XCircle size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DYNAMIC WEBSITE CMS */}
      {activeTab === 'cms' && (
        <div className="row g-4">
          {/* Services CMS */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
              <h4 className="h6 fw-bold text-dark border-bottom pb-2 mb-3">1. Service Types</h4>
              <form onSubmit={handleAddService} className="mb-3">
                <input
                  type="text"
                  className="form-control form-control-sm mb-2"
                  placeholder="Service Name"
                  required
                  value={newService.title}
                  onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                />
                <input
                  type="text"
                  className="form-control form-control-sm mb-2"
                  placeholder="Short Description"
                  required
                  value={newService.description}
                  onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                />
                <button type="submit" className="btn btn-success btn-sm w-100 rounded-pill">
                  <Plus size={14} /> Add Service
                </button>
              </form>

              <div className="d-flex flex-column gap-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {services.map((s) => (
                  <div key={s.id} className="p-2 border rounded-3 d-flex justify-content-between align-items-center bg-light">
                    <div>
                      <strong className="d-block small text-dark">{s.title}</strong>
                      <span className="text-muted" style={{ fontSize: '0.72rem' }}>{s.description}</span>
                    </div>
                    <button onClick={() => handleDeleteService(s.id)} className="btn btn-link text-danger p-0 ms-2">
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Brands CMS */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
              <h4 className="h6 fw-bold text-dark border-bottom pb-2 mb-3">2. Partner Brands</h4>
              <form onSubmit={handleAddBrand} className="mb-3">
                <input
                  type="text"
                  className="form-control form-control-sm mb-2"
                  placeholder="Brand Name"
                  required
                  value={newBrand.name}
                  onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                />
                <input
                  type="text"
                  className="form-control form-control-sm mb-2"
                  placeholder="Category"
                  value={newBrand.category}
                  onChange={(e) => setNewBrand({ ...newBrand, category: e.target.value })}
                />
                <button type="submit" className="btn btn-success btn-sm w-100 rounded-pill">
                  <Plus size={14} /> Add Brand
                </button>
              </form>

              <div className="d-flex flex-column gap-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {brands.map((b) => (
                  <div key={b.id} className="p-2 border rounded-3 d-flex justify-content-between align-items-center bg-light">
                    <div>
                      <strong className="d-block small text-dark">{b.name}</strong>
                      <span className="text-muted" style={{ fontSize: '0.72rem' }}>{b.category}</span>
                    </div>
                    <button onClick={() => handleDeleteBrand(b.id)} className="btn btn-link text-danger p-0 ms-2">
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Products CMS */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
              <h4 className="h6 fw-bold text-dark border-bottom pb-2 mb-3">3. Hardware Products</h4>
              <form onSubmit={handleAddProduct} className="mb-3">
                <input
                  type="text"
                  className="form-control form-control-sm mb-2"
                  placeholder="Product Name"
                  required
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                />
                <div className="row g-1 mb-2">
                  <div className="col-6">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Price"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    />
                  </div>
                  <div className="col-6">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Brand"
                      value={newProduct.brand}
                      onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-success btn-sm w-100 rounded-pill">
                  <Plus size={14} /> Add Product
                </button>
              </form>

              <div className="d-flex flex-column gap-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {products.map((p) => (
                  <div key={p.id} className="p-2 border rounded-3 d-flex justify-content-between align-items-center bg-light">
                    <div>
                      <strong className="d-block small text-dark">{p.name}</strong>
                      <span className="text-success fw-bold" style={{ fontSize: '0.72rem' }}>{p.price} &middot; {p.brand}</span>
                    </div>
                    <button onClick={() => handleDeleteProduct(p.id)} className="btn btn-link text-danger p-0 ms-2">
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
