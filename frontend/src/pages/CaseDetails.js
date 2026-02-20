import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';

function CaseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteContent, setNoteContent] = useState('');

  useEffect(() => {
    fetchCaseDetails();
  }, [id]);

  const fetchCaseDetails = async () => {
    try {
      const response = await api.getCaseById(id);
      if (response.success) {
        setCaseData(response.data);
      }
    } catch (error) {
      toast.error('Failed to load case details');
      navigate('/cases');
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    try {
      await api.addCaseNote(id, { content: noteContent });
      setNoteContent('');
      toast.success('Note added');
      fetchCaseDetails();
    } catch (error) {
      toast.error('Failed to add note');
    }
  };

  if (loading) return <div className="loading">Loading case...</div>;
  if (!caseData) return <div>Case not found</div>;

  return (
    <div className="case-details-page">
      <div className="case-header">
        <h1>{caseData.caseNumber}</h1>
        <span className={`status-badge ${caseData.status}`}>
          {caseData.status.replace(/_/g, ' ')}
        </span>
      </div>

      <div className="case-info-grid">
        <div className="info-card">
          <h3>Case Information</h3>
          <p><strong>Title:</strong> {caseData.title}</p>
          <p><strong>Incident Type:</strong> {caseData.incidentType.replace(/_/g, ' ')}</p>
          <p><strong>Severity:</strong> <span className={`severity-badge ${caseData.severity}`}>{caseData.severity}</span></p>
          <p><strong>Status:</strong> {caseData.status.replace(/_/g, ' ')}</p>
          <p><strong>Reported:</strong> {new Date(caseData.reportedDate).toLocaleString()}</p>
          <p><strong>Reporter:</strong> {caseData.reporter?.fullName}</p>
          <p><strong>Assignee:</strong> {caseData.assignee?.fullName || 'Unassigned'}</p>
        </div>

        <div className="info-card">
          <h3>Description</h3>
          <p>{caseData.description}</p>
          {caseData.affectedSystems && (
            <>
              <h4>Affected Systems</h4>
              <p>{caseData.affectedSystems}</p>
            </>
          )}
        </div>
      </div>

      <div className="case-evidence">
        <h3>Evidence ({caseData.evidence?.length || 0})</h3>
        {caseData.evidence?.map((evidence) => (
          <div key={evidence.id} className="evidence-item">
            <span>{evidence.originalName}</span>
            <span className="evidence-type">{evidence.fileType}</span>
          </div>
        ))}
      </div>

      <div className="case-notes">
        <h3>Notes & Timeline</h3>
        <form onSubmit={handleAddNote} className="note-form">
          <textarea
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            placeholder="Add a note..."
            required
          />
          <button type="submit" className="btn-primary">Add Note</button>
        </form>

        <div className="notes-list">
          {caseData.notes?.map((note) => (
            <div key={note.id} className="note-item">
              <div className="note-header">
                <strong>{note.author?.fullName}</strong>
                <span className="note-date">{new Date(note.createdAt).toLocaleString()}</span>
              </div>
              <p>{note.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CaseDetails;
