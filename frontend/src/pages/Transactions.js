import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    account_id: '', transaction_date: new Date().toISOString().split('T')[0],
    transaction_type: 'credit', amount: '', description: '', reference: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [transactionsRes, accountsRes] = await Promise.all([
        axios.get(`${API}/transactions`),
        axios.get(`${API}/accounts`)
      ]);
      setTransactions(transactionsRes.data);
      setAccounts(accountsRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/transactions`, formData);
      fetchData();
      setFormData({ account_id: '', transaction_date: new Date().toISOString().split('T')[0], transaction_type: 'credit', amount: '', description: '', reference: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const getAccountName = (accId) => {
    const acc = accounts.find(a => a.id === accId);
    return acc ? acc.account_name : 'Unknown';
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div data-testid="transactions-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title" data-testid="transactions-title">Transactions</h1>
          <p className="page-subtitle">Track financial transactions</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" data-testid="toggle-transaction-form-btn">
          <Plus size={18} /> {showForm ? 'Cancel' : 'Add Transaction'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '24px' }} data-testid="transaction-form">
          <h2 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>Add New Transaction</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Account</label>
                <select data-testid="select-account" value={formData.account_id} onChange={(e) => setFormData({ ...formData, account_id: e.target.value })} required>
                  <option value="">Select Account</option>
                  {accounts.map(a => <option key={a.id} value={a.id}>{a.account_name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Date</label>
                <input data-testid="input-transaction-date" type="date" value={formData.transaction_date} onChange={(e) => setFormData({ ...formData, transaction_date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select data-testid="select-transaction-type" value={formData.transaction_type} onChange={(e) => setFormData({ ...formData, transaction_type: e.target.value })}>
                  <option value="credit">Credit</option>
                  <option value="debit">Debit</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Amount</label>
                <input data-testid="input-amount" type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Reference</label>
                <input data-testid="input-reference" value={formData.reference} onChange={(e) => setFormData({ ...formData, reference: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea data-testid="input-description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows="2" />
            </div>
            <button type="submit" className="btn btn-primary" data-testid="submit-transaction-btn">Add Transaction</button>
          </form>
        </div>
      )}

      <div className="table-container" data-testid="transactions-table">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Account</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Reference</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>No transactions found.</td></tr>
            ) : (
              transactions.map((txn) => (
                <tr key={txn.id} data-testid={`transaction-row-${txn.id}`}>
                  <td>{txn.transaction_date}</td>
                  <td>{getAccountName(txn.account_id)}</td>
                  <td>
                    <span className={`badge badge-${txn.transaction_type === 'credit' ? 'success' : 'warning'}`}>
                      {txn.transaction_type}
                    </span>
                  </td>
                  <td>${parseFloat(txn.amount).toFixed(2)}</td>
                  <td>{txn.reference || '-'}</td>
                  <td>{txn.description || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Transactions;