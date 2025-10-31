import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    name: '', description: '', start_date: '', end_date: '', budget: '', status: 'active', manager_id: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [projectsRes, employeesRes] = await Promise.all([
        axios.get(`${API}/projects`),
        axios.get(`${API}/employees`)
      ]);
      setProjects(projectsRes.data);
      setEmployees(employeesRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProject) {
        await axios.put(`${API}/projects/${editingProject.id}`, formData);
      } else {
        await axios.post(`${API}/projects`, formData);
      }
      fetchData();
      resetForm();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this project?')) {
      try {
        await axios.delete(`${API}/projects/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData(project);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', start_date: '', end_date: '', budget: '', status: 'active', manager_id: '' });
    setEditingProject(null);
    setShowForm(false);
  };

  const getEmployeeName = (empId) => {
    const emp = employees.find(e => e.id === empId);
    return emp ? `${emp.first_name} ${emp.last_name}` : '-';
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div data-testid="projects-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title" data-testid="projects-title">Projects</h1>
          <p className="page-subtitle">Manage project portfolio</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" data-testid="toggle-project-form-btn">
          <Plus size={18} /> {showForm ? 'Cancel' : 'Create Project'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '24px' }} data-testid="project-form">
          <h2 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>
            {editingProject ? 'Edit Project' : 'Create New Project'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Project Name</label>
              <input data-testid="input-name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea data-testid="input-description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows="3" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Start Date</label>
                <input data-testid="input-start-date" type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input data-testid="input-end-date" type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Budget</label>
                <input data-testid="input-budget" type="number" step="0.01" value={formData.budget} onChange={(e) => setFormData({ ...formData, budget: e.target.value })} required />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Project Manager</label>
                <select data-testid="select-manager" value={formData.manager_id} onChange={(e) => setFormData({ ...formData, manager_id: e.target.value })}>
                  <option value="">Select Manager</option>
                  {employees.filter(e => e.status === 'active').map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select data-testid="select-status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="on-hold">On Hold</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <button type="submit" className="btn btn-primary" data-testid="submit-project-btn">{editingProject ? 'Update' : 'Create'}</button>
              <button type="button" onClick={resetForm} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container" data-testid="projects-table">
        <table>
          <thead>
            <tr>
              <th>Project Name</th>
              <th>Manager</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Budget</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>No projects found.</td></tr>
            ) : (
              projects.map((proj) => (
                <tr key={proj.id} data-testid={`project-row-${proj.id}`}>
                  <td>{proj.name}</td>
                  <td>{getEmployeeName(proj.manager_id)}</td>
                  <td>{proj.start_date}</td>
                  <td>{proj.end_date || '-'}</td>
                  <td>${parseFloat(proj.budget).toFixed(2)}</td>
                  <td>
                    <span className={`badge badge-${
                      proj.status === 'active' ? 'success' : 
                      proj.status === 'completed' ? 'info' : 
                      proj.status === 'cancelled' ? 'danger' : 'warning'
                    }`}>
                      {proj.status}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <button onClick={() => handleEdit(proj)} className="icon-btn edit" data-testid={`edit-project-${proj.id}`}>
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(proj.id)} className="icon-btn delete" data-testid={`delete-project-${proj.id}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Projects;