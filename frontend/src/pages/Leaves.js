import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Check, X } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Leaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    employee_id: '',
    leave_type: 'sick',
    start_date: '',
    end_date: '',
    reason: '',
    status: 'pending'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [leavesRes, employeesRes] = await Promise.all([
        axios.get(`${API}/leaves`),
        axios.get(`${API}/employees`)
      ]);
      setLeaves(leavesRes.data);
      setEmployees(employeesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/leaves`, formData);
      fetchData();
      setFormData({
        employee_id: '',
        leave_type: 'sick',
        start_date: '',
        end_date: '',
        reason: '',
        status: 'pending'
      });
    } catch (error) {
      console.error('Error creating leave:', error);
    }
  };

  const updateLeaveStatus = async (leaveId, status) => {
    try {
      await axios.put(`${API}/leaves/${leaveId}`, { status });
      fetchData();
    } catch (error) {
      console.error('Error updating leave:', error);
    }
  };

  const getEmployeeName = (empId) => {
    const emp = employees.find(e => e.id === empId);
    return emp ? `${emp.first_name} ${emp.last_name}` : 'Unknown';
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div data-testid="leaves-page">
      <div className="page-header">
        <h1 className="page-title" data-testid="leaves-title">Leave Requests</h1>
        <p className="page-subtitle">Manage employee leave requests</p>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <h2 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>Request Leave</h2>
        <form onSubmit={handleSubmit} data-testid="leave-form">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div className="form-group">
              <label>Employee</label>
              <select
                data-testid="select-employee"
                value={formData.employee_id}
                onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                required
              >
                <option value="">Select Employee</option>
                {employees.filter(e => e.status === 'active').map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Leave Type</label>
              <select
                data-testid="select-leave-type"
                value={formData.leave_type}
                onChange={(e) => setFormData({ ...formData, leave_type: e.target.value })}
              >
                <option value="sick">Sick Leave</option>
                <option value="casual">Casual Leave</option>
                <option value="annual">Annual Leave</option>
                <option value="emergency">Emergency Leave</option>
              </select>
            </div>
            <div className="form-group">
              <label>Start Date</label>
              <input
                data-testid="input-start-date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>End Date</label>
              <input
                data-testid="input-end-date"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Reason</label>
            <textarea
              data-testid="input-reason"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              rows="3"
            />
          </div>
          <button type="submit" className="btn btn-primary" data-testid="submit-leave-btn">
            <Plus size={18} /> Submit Request
          </button>
        </form>
      </div>

      <div className="table-container" data-testid="leaves-table">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Leave Type</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaves.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                  No leave requests found.
                </td>
              </tr>
            ) : (
              leaves.map((leave) => (
                <tr key={leave.id} data-testid={`leave-row-${leave.id}`}>
                  <td>{getEmployeeName(leave.employee_id)}</td>
                  <td style={{ textTransform: 'capitalize' }}>{leave.leave_type}</td>
                  <td>{leave.start_date}</td>
                  <td>{leave.end_date}</td>
                  <td>{leave.reason || '-'}</td>
                  <td>
                    <span className={`badge badge-${
                      leave.status === 'approved' ? 'success' : 
                      leave.status === 'rejected' ? 'danger' : 'warning'
                    }`}>
                      {leave.status}
                    </span>
                  </td>
                  <td>
                    {leave.status === 'pending' && (
                      <div className="actions">
                        <button 
                          onClick={() => updateLeaveStatus(leave.id, 'approved')} 
                          className="btn btn-sm btn-success"
                          data-testid={`approve-leave-${leave.id}`}
                        >
                          <Check size={14} /> Approve
                        </button>
                        <button 
                          onClick={() => updateLeaveStatus(leave.id, 'rejected')} 
                          className="btn btn-sm btn-danger"
                          data-testid={`reject-leave-${leave.id}`}
                        >
                          <X size={14} /> Reject
                        </button>
                      </div>
                    )}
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

export default Leaves;