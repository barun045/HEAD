import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    project_id: '', title: '', description: '', assigned_to: '', priority: 'medium', status: 'todo', due_date: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tasksRes, projectsRes, employeesRes] = await Promise.all([
        axios.get(`${API}/tasks`),
        axios.get(`${API}/projects`),
        axios.get(`${API}/employees`)
      ]);
      setTasks(tasksRes.data);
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
      if (editingTask) {
        await axios.put(`${API}/tasks/${editingTask.id}`, formData);
      } else {
        await axios.post(`${API}/tasks`, formData);
      }
      fetchData();
      resetForm();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this task?')) {
      try {
        await axios.delete(`${API}/tasks/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData(task);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ project_id: '', title: '', description: '', assigned_to: '', priority: 'medium', status: 'todo', due_date: '' });
    setEditingTask(null);
    setShowForm(false);
  };

  const getProjectName = (projId) => {
    const proj = projects.find(p => p.id === projId);
    return proj ? proj.name : 'Unknown';
  };

  const getEmployeeName = (empId) => {
    const emp = employees.find(e => e.id === empId);
    return emp ? `${emp.first_name} ${emp.last_name}` : '-';
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div data-testid="tasks-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title" data-testid="tasks-title">Tasks</h1>
          <p className="page-subtitle">Manage project tasks</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" data-testid="toggle-task-form-btn">
          <Plus size={18} /> {showForm ? 'Cancel' : 'Create Task'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '24px' }} data-testid="task-form">
          <h2 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Project</label>
                <select data-testid="select-project" value={formData.project_id} onChange={(e) => setFormData({ ...formData, project_id: e.target.value })} required>
                  <option value="">Select Project</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Assigned To</label>
                <select data-testid="select-assigned-to" value={formData.assigned_to} onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}>
                  <option value="">Unassigned</option>
                  {employees.filter(e => e.status === 'active').map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Task Title</label>
              <input data-testid="input-title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea data-testid="input-description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows="2" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Priority</label>
                <select data-testid="select-priority" value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select data-testid="select-status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input data-testid="input-due-date" type="date" value={formData.due_date} onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <button type="submit" className="btn btn-primary" data-testid="submit-task-btn">{editingTask ? 'Update' : 'Create'}</button>
              <button type="button" onClick={resetForm} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container" data-testid="tasks-table">
        <table>
          <thead>
            <tr>
              <th>Task</th>
              <th>Project</th>
              <th>Assigned To</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>No tasks found.</td></tr>
            ) : (
              tasks.map((task) => (
                <tr key={task.id} data-testid={`task-row-${task.id}`}>
                  <td>{task.title}</td>
                  <td>{getProjectName(task.project_id)}</td>
                  <td>{getEmployeeName(task.assigned_to)}</td>
                  <td>
                    <span className={`badge badge-${
                      task.priority === 'high' ? 'danger' : 
                      task.priority === 'medium' ? 'warning' : 'secondary'
                    }`}>
                      {task.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${
                      task.status === 'completed' ? 'success' : 
                      task.status === 'in-progress' ? 'info' : 'secondary'
                    }`}>
                      {task.status}
                    </span>
                  </td>
                  <td>{task.due_date || '-'}</td>
                  <td>
                    <div className="actions">
                      <button onClick={() => handleEdit(task)} className="icon-btn edit" data-testid={`edit-task-${task.id}`}>
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(task.id)} className="icon-btn delete" data-testid={`delete-task-${task.id}`}>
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

export default Tasks;