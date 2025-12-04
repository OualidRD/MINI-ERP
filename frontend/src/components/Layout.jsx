import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleDisplay = (role) => {
    const roles = {
      admin: 'Administrator',
      supervisor: 'Supervisor',
      operator: 'Operator',
      client: 'Client',
    };
    return roles[role] || role;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-lg">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-blue-600">
            MiniERP
          </Link>
          
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm">
                  <strong>{user.fullName}</strong>
                  <span className="text-gray-500 ml-2">({getRoleDisplay(user.role)})</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  Logout
                </button>
              </>
            ) : null}
          </div>
        </div>
      </nav>

      <div className="flex">
        {user && <Sidebar role={user.role} />}
        <main className="flex-1">
          <div className="container mx-auto p-4">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function Sidebar({ role }) {
  const getNavItems = () => {
    const commonItems = [
      { label: 'Dashboard', href: '/' },
    ];

    if (role === 'admin') {
      return [
        ...commonItems,
        { label: 'Users', href: '/admin/users' },
        { label: 'Leads', href: '/admin/leads' },
        { label: 'Clients', href: '/admin/clients' },
        { label: 'Products', href: '/admin/products' },
        { label: 'Claims', href: '/admin/claims' },
        { label: 'Analytics', href: '/admin/analytics' },
      ];
    } else if (role === 'supervisor') {
      return [
        ...commonItems,
        { label: 'Operators', href: '/supervisor/operators' },
        { label: 'Leads', href: '/supervisor/leads' },
        { label: 'Claims', href: '/supervisor/claims' },
      ];
    } else if (role === 'operator') {
      return [
        ...commonItems,
        { label: 'My Leads', href: '/operator/leads' },
        { label: 'My Claims', href: '/operator/claims' },
      ];
    } else if (role === 'client') {
      return [
        ...commonItems,
        { label: 'My Claims', href: '/client/claims' },
        { label: 'My Products', href: '/client/products' },
      ];
    }

    return commonItems;
  };

  const items = getNavItems();

  return (
    <aside className="w-64 bg-white shadow-md p-6">
      <nav className="space-y-2">
        {items.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className="block px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
