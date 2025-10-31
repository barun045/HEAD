import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    order_id: '', invoice_number: '', issue_date: new Date().toISOString().split('T')[0],
    due_date: '', amount: '', status: 'unpaid'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invoicesRes, ordersRes] = await Promise.all([
        axios.get(`${API}/invoices`),
        axios.get(`${API}/orders`)
      ]);
      setInvoices(invoicesRes.data);
      setOrders(ordersRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/invoices`, formData);
      fetchData();
      setFormData({ order_id: '', invoice_number: '', issue_date: new Date().toISOString().split('T')[0], due_date: '', amount: '', status: 'unpaid' });
      setShowForm(false);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div data-testid="invoices-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title" data-testid="invoices-title">Invoices</h1>
          <p className="page-subtitle">Manage billing and invoices</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" data-testid="toggle-invoice-form-btn">
          <Plus size={18} /> {showForm ? 'Cancel' : 'Create Invoice'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '24px' }} data-testid="invoice-form">
          <h2 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>Create New Invoice</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Order</label>
                <select data-testid="select-order" value={formData.order_id} onChange={(e) => setFormData({ ...formData, order_id: e.target.value })} required>
                  <option value="">Select Order</option>
                  {orders.map(o => <option key={o.id} value={o.id}>Order #{o.id} - ${o.total_amount}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Invoice Number</label>
                <input data-testid="input-invoice-number" value={formData.invoice_number} onChange={(e) => setFormData({ ...formData, invoice_number: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Issue Date</label>
                <input data-testid="input-issue-date" type="date" value={formData.issue_date} onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input data-testid="input-due-date" type="date" value={formData.due_date} onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Amount</label>
                <input data-testid="input-amount" type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select data-testid="select-status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" data-testid="submit-invoice-btn">Create Invoice</button>
          </form>
        </div>
      )}

      <div className="table-container" data-testid="invoices-table">
        <table>
          <thead>
            <tr>
              <th>Invoice Number</th>
              <th>Order ID</th>
              <th>Issue Date</th>
              <th>Due Date</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>No invoices found.</td></tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} data-testid={`invoice-row-${inv.id}`}>
                  <td>{inv.invoice_number}</td>
                  <td>#{inv.order_id}</td>
                  <td>{inv.issue_date}</td>
                  <td>{inv.due_date}</td>
                  <td>${parseFloat(inv.amount).toFixed(2)}</td>
                  <td>
                    <span className={`badge badge-${
                      inv.status === 'paid' ? 'success' : 
                      inv.status === 'overdue' ? 'danger' : 'warning'
                    }`}>
                      {inv.status}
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

export default Invoices;