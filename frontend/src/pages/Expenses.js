import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    category: '', amount: '', expense_date: new Date().toISOString().split('T')[0], description: '', status: 'pending'
  });

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const response = await axios.get(`${API}/expenses`);
      setExpenses(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/expenses`, formData);
      fetchExpenses();
      setFormData({ category: '', amount: '', expense_date: new Date().toISOString().split('T')[0], description: '', status: 'pending' });
      setShowForm(false);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div data-testid="expenses-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title" data-testid="expenses-title">Expenses</h1>
          <p className="page-subtitle">Track business expenses</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" data-testid="toggle-expense-form-btn">
          <Plus size={18} /> {showForm ? 'Cancel' : 'Add Expense'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '24px' }} data-testid="expense-form">
          <h2 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>Add New Expense</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Category</label>
                <select data-testid="select-category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} required>
                  <option value="">Select Category</option>
                  <option value="office">Office</option>
                  <option value="travel">Travel</option>
                  <option value="utilities">Utilities</option>
                  <option value="salaries">Salaries</option>
                  <option value="marketing">Marketing</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Amount</label>
                <input data-testid="input-amount" type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Date</label>
                <input data-testid="input-expense-date" type="date" value={formData.expense_date} onChange={(e) => setFormData({ ...formData, expense_date: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea data-testid="input-description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows="2" />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select data-testid="select-status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" data-testid="submit-expense-btn">Add Expense</button>
          </form>
        </div>
      )}

      <div className="table-container" data-testid="expenses-table">
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Description</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>No expenses found.</td></tr>
            ) : (
              expenses.map((exp) => (
                <tr key={exp.id} data-testid={`expense-row-${exp.id}`}>
                  <td style={{ textTransform: 'capitalize' }}>{exp.category}</td>
                  <td>${parseFloat(exp.amount).toFixed(2)}</td>
                  <td>{exp.expense_date}</td>
                  <td>{exp.description || '-'}</td>
                  <td>
                    <span className={`badge badge-${
                      exp.status === 'approved' ? 'success' : 
                      exp.status === 'rejected' ? 'danger' : 'warning'
                    }`}>
                      {exp.status}
                    </span>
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

export default Expenses;