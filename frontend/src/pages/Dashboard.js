import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Package, UserCheck, FolderKanban, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading" data-testid="dashboard-loading">Loading dashboard...</div>;
  }

  return (
    <div data-testid="dashboard-page">
      <div className="page-header">
        <h1 className="page-title" data-testid="dashboard-title">Dashboard</h1>
        <p className="page-subtitle">Welcome to your ERP System Overview</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue" data-testid="stat-employees">
          <div className="stat-label">Active Employees</div>
          <div className="stat-value" data-testid="stat-employees-value">{stats?.employees || 0}</div>
          <Users size={24} style={{ marginTop: '12px', opacity: 0.6 }} />
        </div>

        <div className="stat-card green" data-testid="stat-products">
          <div className="stat-label">Total Products</div>
          <div className="stat-value" data-testid="stat-products-value">{stats?.products || 0}</div>
          <Package size={24} style={{ marginTop: '12px', opacity: 0.6 }} />
        </div>

        <div className="stat-card purple" data-testid="stat-customers">
          <div className="stat-label">Active Customers</div>
          <div className="stat-value" data-testid="stat-customers-value">{stats?.customers || 0}</div>
          <UserCheck size={24} style={{ marginTop: '12px', opacity: 0.6 }} />
        </div>

        <div className="stat-card orange" data-testid="stat-projects">
          <div className="stat-label">Active Projects</div>
          <div className="stat-value" data-testid="stat-projects-value">{stats?.projects || 0}</div>
          <FolderKanban size={24} style={{ marginTop: '12px', opacity: 0.6 }} />
        </div>

        <div className="stat-card cyan" data-testid="stat-sales">
          <div className="stat-label">Total Sales</div>
          <div className="stat-value" data-testid="stat-sales-value">${stats?.total_sales?.toFixed(2) || '0.00'}</div>
          <TrendingUp size={24} style={{ marginTop: '12px', opacity: 0.6 }} />
        </div>

        <div className="stat-card red" data-testid="stat-expenses">
          <div className="stat-label">Total Expenses</div>
          <div className="stat-value" data-testid="stat-expenses-value">${stats?.total_expenses?.toFixed(2) || '0.00'}</div>
          <TrendingDown size={24} style={{ marginTop: '12px', opacity: 0.6 }} />
        </div>

        <div className="stat-card pink" data-testid="stat-profit">
          <div className="stat-label">Net Profit</div>
          <div className="stat-value" data-testid="stat-profit-value">${stats?.net_profit?.toFixed(2) || '0.00'}</div>
          <DollarSign size={24} style={{ marginTop: '12px', opacity: 0.6 }} />
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '16px', fontSize: '20px', fontWeight: '600' }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" data-testid="quick-add-employee">Add Employee</button>
          <button className="btn btn-primary" data-testid="quick-add-product">Add Product</button>
          <button className="btn btn-primary" data-testid="quick-add-customer">Add Customer</button>
          <button className="btn btn-primary" data-testid="quick-create-order">Create Order</button>
          <button className="btn btn-primary" data-testid="quick-create-project">Create Project</button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;