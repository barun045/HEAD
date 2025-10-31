import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    account_name: '', account_type: '', balance: 0, description: ''
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await axios.get(`${API}/accounts`);
      setAccounts(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/accounts`, formData);
      fetchAccounts();
      setFormData({ account_name: '', account_type: '', balance: 0, description: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div data-testid="accounts-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title" data-testid="accounts-title">Accounts</h1>
          <p className="page-subtitle">Manage financial accounts</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" data-testid="toggle-account-form-btn">
          <Plus size={18} /> {showForm ? 'Cancel' : 'Add Account'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '24px' }} data-testid="account-form">
          <h2 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>Add New Account</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Account Name</label>
                <input data-testid="input-account-name" value={formData.account_name} onChange={(e) => setFormData({ ...formData, account_name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Account Type</label>
                <select data-testid="select-account-type" value={formData.account_type} onChange={(e) => setFormData({ ...formData, account_type: e.target.value })} required>
                  <option value="">Select Type</option>
                  <option value="asset">Asset</option>
                  <option value="liability">Liability</option>
                  <option value="equity">Equity</option>
                  <option value="revenue">Revenue</option>
                  <option value="expense">Expense</option>
                </select>
              </div>
              <div className="form-group">
                <label>Opening Balance</label>
                <input data-testid="input-balance" type="number" step="0.01" value={formData.balance} onChange={(e) => setFormData({ ...formData, balance: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea data-testid="input-description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows="2" />
            </div>
            <button type="submit" className="btn btn-primary" data-testid="submit-account-btn">Create Account</button>
          </form>
        </div>
      )}

      <div className="table-container" data-testid="accounts-table">
        <table>
          <thead>
            <tr>
              <th>Account Name</th>
              <th>Type</th>
              <th>Balance</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {accounts.length === 0 ? (
              <tr><td colSpan="4" style={{ textAlign: 'center', padding: '40px' }}>No accounts found.</td></tr>
            ) : (
              accounts.map((acc) => (
                <tr key={acc.id} data-testid={`account-row-${acc.id}`}>
                  <td>{acc.account_name}</td>
                  <td style={{ textTransform: 'capitalize' }}>{acc.account_type}</td>
                  <td>${parseFloat(acc.balance).toFixed(2)}</td>
                  <td>{acc.description || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Accounts;