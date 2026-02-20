import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';

function CaseList() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    severity: '',
    incidentType: '',
    search: ''
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    limit: 10
  });

  useEffect(() => {
    fetchCases();
  }, [filters, pagination.currentPage]);

  const fetchCases = async () => {
    try {
      const params = {
        page: pagination.currentPage,
        limit: pagination.limit,
        ...filters
      };
      
      const response = await api.getCases(params);
      if (response.success) {
        setCases(response.data.cases);
        setPagination(prev => ({
          ...prev,
          ...response.data.pagination
        }));
      }
    } catch (error) {
      toast.error('Failed to fetch cases');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: '#ef4444',
      high: '#f97316',
      medium: '#fbbf24',
      low: '#22c55e'
    };
    return colors[severity] || '#6b7280';
  };

  if (loading) return <div className="loading">Loading cases...</div>;

  return (
    <div className="cases-page">
      <div className="page-header">
        <h1>All Cases</h1>
        <Link to="/cases/new" className="btn-primary">
          + New Case
        </Link>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <input
          type="text"
          name="search"
          placeholder="Search cases..."
          value={filters.search}
          onChange={handleFilterChange}
          className="search-input"
        />

        <select name="status" value={filters.status} onChange={handleFilterChange}>
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="under_review">Under Review</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <select name="severity" value={filters.severity} onChange={handleFilterChange}>
          <option value="">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select name="incidentType" value={filters.incidentType} onChange={handleFilterChange}>
          <option value="">All Types</option>
          <option value="phishing">Phishing</option>
          <option value="malware">Malware</option>
          <option value="ddos">DDoS</option>
          <option value="data_breach">Data Breach</option>
          <option value="unauthorized_access">Unauthorized Access</option>
        </select>
      </div>

      {/* Cases Table */}
      <div className="cases-table">
        <table>
          <thead>
            <tr>
              <th>Case #</th>
              <th>Title</th>
              <th>Type</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Reporter</th>
              <th>Assignee</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {cases.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center' }}>
                  No cases found
                </td>
              </tr>
            ) : (
              cases.map((caseItem) => (
                <tr key={caseItem.id}>
                  <td><strong>{caseItem.caseNumber}</strong></td>
                  <td>{caseItem.title}</td>
                  <td>{caseItem.incidentType.replace(/_/g, ' ')}</td>
                  <td>
                    <span 
                      className="severity-badge"
                      style={{ backgroundColor: getSeverityColor(caseItem.severity) }}
                    >
                      {caseItem.severity}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${caseItem.status}`}>
                      {caseItem.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td>{caseItem.reporter?.fullName || 'N/A'}</td>
                  <td>{caseItem.assignee?.fullName || 'Unassigned'}</td>
                  <td>{new Date(caseItem.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Link to={`/cases/${caseItem.id}`} className="btn-small">
                      View
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}
            disabled={pagination.currentPage === 1}
          >
            Previous
          </button>
          <span>
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}
            disabled={pagination.currentPage === pagination.totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default CaseList;
