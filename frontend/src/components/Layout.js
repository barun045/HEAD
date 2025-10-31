import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Calendar, FileText, Package, 
  Truck, UserCheck, ShoppingCart, Receipt, Wallet,
  CreditCard, TrendingDown, FolderKanban, CheckSquare
} from 'lucide-react';

const Layout = () => {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo" data-testid="sidebar-logo">
            <LayoutDashboard size={28} />
            <span>ERP System</span>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-section-title">Overview</div>
            <NavLink to="/dashboard" className="nav-link" data-testid="nav-dashboard">
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </NavLink>
          </div>
          
          <div className="nav-section">
            <div className="nav-section-title">Human Resources</div>
            <NavLink to="/employees" className="nav-link" data-testid="nav-employees">
              <Users size={18} />
              <span>Employees</span>
            </NavLink>
            <NavLink to="/attendance" className="nav-link" data-testid="nav-attendance">
              <Calendar size={18} />
              <span>Attendance</span>
            </NavLink>
            <NavLink to="/leaves" className="nav-link" data-testid="nav-leaves">
              <FileText size={18} />
              <span>Leave Requests</span>
            </NavLink>
          </div>
          
          <div className="nav-section">
            <div className="nav-section-title">Inventory</div>
            <NavLink to="/products" className="nav-link" data-testid="nav-products">
              <Package size={18} />
              <span>Products</span>
            </NavLink>
            <NavLink to="/suppliers" className="nav-link" data-testid="nav-suppliers">
              <Truck size={18} />
              <span>Suppliers</span>
            </NavLink>
          </div>
          
          <div className="nav-section">
            <div className="nav-section-title">Sales & CRM</div>
            <NavLink to="/customers" className="nav-link" data-testid="nav-customers">
              <UserCheck size={18} />
              <span>Customers</span>
            </NavLink>
            <NavLink to="/orders" className="nav-link" data-testid="nav-orders">
              <ShoppingCart size={18} />
              <span>Orders</span>
            </NavLink>
            <NavLink to="/invoices" className="nav-link" data-testid="nav-invoices">
              <Receipt size={18} />
              <span>Invoices</span>
            </NavLink>
          </div>
          
          <div className="nav-section">
            <div className="nav-section-title">Finance</div>
            <NavLink to="/accounts" className="nav-link" data-testid="nav-accounts">
              <Wallet size={18} />
              <span>Accounts</span>
            </NavLink>
            <NavLink to="/transactions" className="nav-link" data-testid="nav-transactions">
              <CreditCard size={18} />
              <span>Transactions</span>
            </NavLink>
            <NavLink to="/expenses" className="nav-link" data-testid="nav-expenses">
              <TrendingDown size={18} />
              <span>Expenses</span>
            </NavLink>
          </div>
          
          <div className="nav-section">
            <div className="nav-section-title">Projects</div>
            <NavLink to="/projects" className="nav-link" data-testid="nav-projects">
              <FolderKanban size={18} />
              <span>Projects</span>
            </NavLink>
            <NavLink to="/tasks" className="nav-link" data-testid="nav-tasks">
              <CheckSquare size={18} />
              <span>Tasks</span>
            </NavLink>
          </div>
        </nav>
      </aside>
      
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;