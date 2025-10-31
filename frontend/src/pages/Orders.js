import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    customer_id: '', order_date: new Date().toISOString().split('T')[0], total_amount: '', status: 'pending', notes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, customersRes] = await Promise.all([
        axios.get(`${API}/orders`),
        axios.get(`${API}/customers`)
      ]);
      setOrders(ordersRes.data);
      setCustomers(customersRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/orders`, formData);
      fetchData();
      setFormData({ customer_id: '', order_date: new Date().toISOString().split('T')[0], total_amount: '', status: 'pending', notes: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const getCustomerName = (custId) => {
    const cust = customers.find(c => c.id === custId);
    return cust ? cust.name : 'Unknown';
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div data-testid="orders-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title" data-testid="orders-title">Orders</h1>
          <p className="page-subtitle">Manage customer orders</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" data-testid="toggle-order-form-btn">
          <Plus size={18} /> {showForm ? 'Cancel' : 'Create Order'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '24px' }} data-testid="order-form">
          <h2 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>Create New Order</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Customer</label>
                <select data-testid="select-customer" value={formData.customer_id} onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })} required>
                  <option value="">Select Customer</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Order Date</label>
                <input data-testid="input-order-date" type="date" value={formData.order_date} onChange={(e) => setFormData({ ...formData, order_date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Total Amount</label>
                <input data-testid="input-total-amount" type="number" step="0.01" value={formData.total_amount} onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select data-testid="select-status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea data-testid="input-notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows="2" />
            </div>
            <button type="submit" className="btn btn-primary" data-testid="submit-order-btn">Create Order</button>
          </form>
        </div>
      )}

      <div className="table-container" data-testid="orders-table">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Order Date</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>No orders found.</td></tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} data-testid={`order-row-${order.id}`}>
                  <td>#{order.id}</td>
                  <td>{getCustomerName(order.customer_id)}</td>
                  <td>{order.order_date}</td>
                  <td>${parseFloat(order.total_amount).toFixed(2)}</td>
                  <td>
                    <span className={`badge badge-${
                      order.status === 'completed' ? 'success' : 
                      order.status === 'cancelled' ? 'danger' : 'warning'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td>{order.notes || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Orders;