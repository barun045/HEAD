import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '', contact_person: '', email: '', phone: '', address: ''
  });

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const response = await axios.get(`${API}/suppliers`);
      setSuppliers(response.data);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/suppliers`, formData);
      fetchSuppliers();
      setFormData({ name: '', contact_person: '', email: '', phone: '', address: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Error creating supplier:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div data-testid="suppliers-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title" data-testid="suppliers-title">Suppliers</h1>
          <p className="page-subtitle">Manage supplier information</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" data-testid="toggle-supplier-form-btn">
          <Plus size={18} /> {showForm ? 'Cancel' : 'Add Supplier'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '24px' }} data-testid="supplier-form">
          <h2 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>Add New Supplier</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Supplier Name</label>
                <input data-testid="input-name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Contact Person</label>
                <input data-testid="input-contact-person" value={formData.contact_person} onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input data-testid="input-email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input data-testid="input-phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea data-testid="input-address" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} rows="2" />
            </div>
            <button type="submit" className="btn btn-primary" data-testid="submit-supplier-btn">Create Supplier</button>
          </form>
        </div>
      )}

      <div className="table-container" data-testid="suppliers-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact Person</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Address</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>No suppliers found.</td></tr>
            ) : (
              suppliers.map((sup) => (
                <tr key={sup.id} data-testid={`supplier-row-${sup.id}`}>
                  <td>{sup.name}</td>
                  <td>{sup.contact_person || '-'}</td>
                  <td>{sup.email || '-'}</td>
                  <td>{sup.phone || '-'}</td>
                  <td>{sup.address || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Suppliers;