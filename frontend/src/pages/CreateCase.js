import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';

function CreateCase() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    incidentType: 'phishing',
    severity: 'medium',
    location: '',
    affectedSystems: '',
    incidentDate: new Date().toISOString().split('T')[0],
    estimatedImpact: 'medium'
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.createCase(formData);
      if (response.success) {
        toast.success('Case created successfully!');
        navigate(`/cases/${response.data.id}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create case');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-case-page">
      <h1>Create New Incident Case</h1>

      <form onSubmit={handleSubmit} className="case-form">
        <div className="form-group">
          <label>Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="Brief description of the incident"
          />
        </div>

        <div className="form-group">
          <label>Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows="6"
            placeholder="Detailed description of what happened..."
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Incident Type *</label>
            <select name="incidentType" value={formData.incidentType} onChange={handleChange}>
              <option value="phishing">Phishing</option>
              <option value="malware">Malware</option>
              <option value="ddos">DDoS Attack</option>
              <option value="data_breach">Data Breach</option>
              <option value="unauthorized_access">Unauthorized Access</option>
              <option value="ransomware">Ransomware</option>
              <option value="social_engineering">Social Engineering</option>
              <option value="insider_threat">Insider Threat</option>
              <option value="network_intrusion">Network Intrusion</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Severity *</label>
            <select name="severity" value={formData.severity} onChange={handleChange}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Incident Date *</label>
            <input
              type="date"
              name="incidentDate"
              value={formData.incidentDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Estimated Impact</label>
            <select name="estimatedImpact" value={formData.estimatedImpact} onChange={handleChange}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Physical or network location"
          />
        </div>

        <div className="form-group">
          <label>Affected Systems</label>
          <textarea
            name="affectedSystems"
            value={formData.affectedSystems}
            onChange={handleChange}
            rows="3"
            placeholder="List of affected systems, servers, or networks..."
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Case'}
          </button>
          <button type="button" className="btn-secondary" onClick={() => navigate('/cases')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateCase;
