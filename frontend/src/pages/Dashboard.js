import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

function Dashboard() {
  const { user } = useAuth();
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const response = await api.getStatistics();
      if (response.success) {
        setStatistics(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (!statistics) {
    return <div className="error">Failed to load dashboard data</div>;
  }

  const { overview, casesByStatus, casesBySeverity, casesByType, recentCases } = statistics;

  // Prepare data for charts
  const statusData = Object.entries(casesByStatus).map(([status, count]) => ({
    name: status.replace(/_/g, ' ').toUpperCase(),
    value: count
  }));

  const severityData = Object.entries(casesBySeverity).map(([severity, count]) => ({
    name: severity.toUpperCase(),
    value: count
  }));

  const typeData = Object.entries(casesByType).map(([type, count]) => ({
    name: type.replace(/_/g, ' '),
    count
  }));

  const COLORS = {
    status: ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#6b7280'],
    severity: ['#ef4444', '#f97316', '#fbbf24', '#22c55e']
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user.fullName}!</h1>
        <p className="role-badge">{user.role.toUpperCase()}</p>
      </div>

      {/* Overview Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Cases</h3>
          <p className="stat-number">{overview.totalCases}</p>
        </div>
        <div className="stat-card">
          <h3>Cases Today</h3>
          <p className="stat-number">{overview.casesToday}</p>
        </div>
        <div className="stat-card">
          <h3>This Month</h3>
          <p className="stat-number">{overview.casesThisMonth}</p>
        </div>
        {user.role === 'investigator' && (
          <div className="stat-card">
            <h3>Assigned to Me</h3>
            <p className="stat-number">{overview.myAssignedCases}</p>
          </div>
        )}
        <div className="stat-card">
          <h3>Avg Resolution Time</h3>
          <p className="stat-number">{overview.avgResolutionTimeHours.toFixed(1)}h</p>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Cases by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS.status[index % COLORS.status.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Cases by Severity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={severityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#82ca9d"
                dataKey="value"
              >
                {severityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS.severity[index % COLORS.severity.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-card full-width">
        <h3>Cases by Incident Type</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={typeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Cases */}
      <div className="recent-cases">
        <h3>Recent Cases</h3>
        <div className="cases-table">
          <table>
            <thead>
              <tr>
                <th>Case Number</th>
                <th>Title</th>
                <th>Status</th>
                <th>Severity</th>
                <th>Reported By</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentCases.map((caseItem) => (
                <tr key={caseItem.id}>
                  <td>{caseItem.caseNumber}</td>
                  <td>{caseItem.title}</td>
                  <td>
                    <span className={`status-badge ${caseItem.status}`}>
                      {caseItem.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td>
                    <span className={`severity-badge ${caseItem.severity}`}>
                      {caseItem.severity}
                    </span>
                  </td>
                  <td>{caseItem.reporter?.fullName || 'N/A'}</td>
                  <td>{new Date(caseItem.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
