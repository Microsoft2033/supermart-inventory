import { useState } from 'react';
import { useStore } from '../store';
import Modal from '../components/Modal';
import {
  Plus, Edit, Trash2, Shield, ShieldCheck, ShieldAlert,
  Lock, CheckCircle, Info
} from 'lucide-react';
import type { User, PermissionKey, PermissionDef } from '../types';

const PERMISSION_DEFS: PermissionDef[] = [
  { key: 'dashboard',         label: 'Dashboard Access',       description: 'View the dashboard overview and analytics',            group: 'General' },
  { key: 'pos',               label: 'Point of Sale',          description: 'Access the POS, process sales and checkout',           group: 'General' },
  { key: 'view_products',     label: 'View Products',          description: 'View product listings and details',                    group: 'Products' },
  { key: 'add_edit_products', label: 'Add / Edit Products',    description: 'Create new products and edit existing ones',            group: 'Products' },
  { key: 'delete_products',   label: 'Delete Products',        description: 'Permanently remove products from the system',           group: 'Products' },
  { key: 'inventory',         label: 'Manage Inventory',       description: 'Stock in, stock out, adjustments & movement history',   group: 'Inventory' },
  { key: 'view_sales',        label: 'View Sales History',     description: 'View past sales records and print receipts',            group: 'Sales' },
  { key: 'purchases',         label: 'Manage Purchases',       description: 'Create purchase orders and receive stock',              group: 'Purchases' },
  { key: 'suppliers',         label: 'Manage Suppliers',       description: 'Add, edit, and remove suppliers',                       group: 'Contacts' },
  { key: 'customers',         label: 'Manage Customers',       description: 'Add, edit, and remove customer records',                group: 'Contacts' },
  { key: 'reports',           label: 'View Reports',           description: 'Access sales, purchase, P&L, and inventory reports',    group: 'Reports' },
  { key: 'manage_users',      label: 'Manage Users',           description: 'Add, edit, delete users and manage role permissions',   group: 'Administration' },
  { key: 'settings',          label: 'System Settings',        description: 'Configure store info, tax, currency, receipts',         group: 'Administration' },
];

const GROUPS = ['General', 'Products', 'Inventory', 'Sales', 'Purchases', 'Contacts', 'Reports', 'Administration'];

export default function Users() {
  const { users, addUser, updateUser, deleteUser, rolePermissions, setRolePermission, currentUser } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'permissions'>('users');
  const [permSaved, setPermSaved] = useState(false);
  const [editingRole, setEditingRole] = useState<'admin' | 'manager' | 'cashier'>('manager');
  const [hoveredPerm, setHoveredPerm] = useState<string | null>(null);

  const isAdmin = currentUser.role === 'admin';

  const [form, setForm] = useState({
    name: '', email: '', role: 'cashier' as User['role'], isActive: true,
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', email: '', role: 'cashier', isActive: true });
    setShowModal(true);
  };

  const openEdit = (u: User) => {
    setEditing(u);
    setForm({ name: u.name, email: u.email, role: u.role, isActive: u.isActive });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateUser(editing.id, form);
    } else {
      addUser(form);
    }
    setShowModal(false);
  };

  const togglePermission = (role: 'admin' | 'manager' | 'cashier', key: PermissionKey) => {
    
    if (role === 'admin' && key === 'manage_users') return;
    setRolePermission(role, key, !rolePermissions[role][key]);
  };

  const enableAll = (role: 'admin' | 'manager' | 'cashier') => {
    PERMISSION_DEFS.forEach(p => setRolePermission(role, p.key, true));
  };

  const disableAll = (role: 'admin' | 'manager' | 'cashier') => {
    PERMISSION_DEFS.forEach(p => {
      if (role === 'admin' && p.key === 'manage_users') return; 
      setRolePermission(role, p.key, false);
    });
  };

  const showSaved = () => {
    setPermSaved(true);
    setTimeout(() => setPermSaved(false), 2000);
  };

  const roleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <ShieldAlert size={16} className="text-red-500" />;
      case 'manager': return <ShieldCheck size={16} className="text-blue-500" />;
      default: return <Shield size={16} className="text-gray-400" />;
    }
  };

  const roleBadge = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-700';
      case 'manager': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const roleColor = (role: string) => {
    switch (role) {
      case 'admin': return { bg: 'bg-red-50', border: 'border-red-200', accent: 'text-red-600', ring: 'ring-red-200', activeBg: 'bg-red-600', hoverBg: 'hover:bg-red-50' };
      case 'manager': return { bg: 'bg-blue-50', border: 'border-blue-200', accent: 'text-blue-600', ring: 'ring-blue-200', activeBg: 'bg-blue-600', hoverBg: 'hover:bg-blue-50' };
      default: return { bg: 'bg-gray-50', border: 'border-gray-200', accent: 'text-gray-600', ring: 'ring-gray-200', activeBg: 'bg-gray-600', hoverBg: 'hover:bg-gray-50' };
    }
  };

  const enabledCount = (role: 'admin' | 'manager' | 'cashier') =>
    PERMISSION_DEFS.filter(p => rolePermissions[role][p.key]).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">User Management</h2>
          <p className="text-sm text-gray-500">{users.length} users • Manage roles and permissions</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">
          <Plus size={16} /> Add User
        </button>
      </div>

      
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button onClick={() => setActiveTab('users')}
          className={`px-5 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2
            ${activeTab === 'users' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Shield size={15} /> Users
        </button>
        <button onClick={() => setActiveTab('permissions')}
          className={`px-5 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2
            ${activeTab === 'permissions' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Lock size={15} /> Role Permissions
        </button>
      </div>

      
      {activeTab === 'users' && (
        <>
          
          <div className="grid grid-cols-3 gap-4">
            {(['admin', 'manager', 'cashier'] as const).map(role => {
              const count = users.filter(u => u.role === role).length;
              const perms = enabledCount(role);
              const c = roleColor(role);
              return (
                <div key={role} className={`bg-white rounded-xl border ${c.border} p-4`}>
                  <div className="flex items-center gap-3">
                    {roleIcon(role)}
                    <div>
                      <p className="text-sm font-semibold text-gray-800 capitalize">{role}s</p>
                      <p className="text-xs text-gray-400">{count} user{count !== 1 ? 's' : ''} • {perms}/{PERMISSION_DEFS.length} permissions</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">User</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">Role</th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">Permissions</th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Created</th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                            {u.name.charAt(0)}
                          </div>
                          <span className="font-medium text-gray-800">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{u.email}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${roleBadge(u.role)}`}>
                          {roleIcon(u.role)} {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-xs text-gray-500">{enabledCount(u.role)} of {PERMISSION_DEFS.length}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{u.createdAt}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => openEdit(u)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                            <Edit size={16} />
                          </button>
                          {u.id !== 'user-1' && (
                            <button onClick={() => deleteUser(u.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      
      {activeTab === 'permissions' && (
        <div className="space-y-5">
          
          {!isAdmin && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <Info size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-800">View Only</p>
                <p className="text-xs text-amber-700">Only Administrators can modify role permissions.</p>
              </div>
            </div>
          )}

          {isAdmin && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
              <Info size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-blue-800">Permission Management</p>
                <p className="text-xs text-blue-700">
                  Toggle individual permissions for each role below. Changes apply immediately to all users with that role.
                  The sidebar menu and page access are enforced based on these permissions.
                </p>
              </div>
            </div>
          )}

          
          <div className="flex flex-col lg:flex-row gap-5">
            
            <div className="w-full lg:w-64 flex-shrink-0 space-y-2">
              {(['admin', 'manager', 'cashier'] as const).map(role => {
                const c = roleColor(role);
                const count = enabledCount(role);
                const isActive = editingRole === role;
                return (
                  <button
                    key={role}
                    onClick={() => setEditingRole(role)}
                    className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all
                      ${isActive ? `${c.bg} ${c.border} ring-2 ${c.ring}` : 'bg-white border-gray-200 hover:border-gray-300'}`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isActive ? c.activeBg + ' text-white' : 'bg-gray-100 text-gray-500'}`}>
                      {role === 'admin' ? <ShieldAlert size={20} /> : role === 'manager' ? <ShieldCheck size={20} /> : <Shield size={20} />}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-semibold capitalize ${isActive ? c.accent : 'text-gray-800'}`}>{role}</p>
                      <p className="text-xs text-gray-400">{count}/{PERMISSION_DEFS.length} permissions</p>
                      
                      <div className="w-full h-1.5 bg-gray-200 rounded-full mt-1.5 overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${role === 'admin' ? 'bg-red-500' : role === 'manager' ? 'bg-blue-500' : 'bg-gray-500'}`}
                          style={{ width: `${(count / PERMISSION_DEFS.length) * 100}%` }} />
                      </div>
                    </div>
                  </button>
                );
              })}

              
              <div className="bg-white rounded-xl border border-gray-200 p-4 mt-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Users with "{editingRole}" role
                </p>
                <div className="space-y-2">
                  {users.filter(u => u.role === editingRole).map(u => (
                    <div key={u.id} className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-[10px]">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-800">{u.name}</p>
                        <p className="text-[10px] text-gray-400">{u.email}</p>
                      </div>
                      <span className={`ml-auto w-2 h-2 rounded-full ${u.isActive ? 'bg-green-500' : 'bg-gray-300'}`} />
                    </div>
                  ))}
                  {users.filter(u => u.role === editingRole).length === 0 && (
                    <p className="text-xs text-gray-400 italic">No users with this role</p>
                  )}
                </div>
              </div>
            </div>

            
            <div className="flex-1 bg-white rounded-xl border border-gray-200 overflow-hidden">
              
              <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {roleIcon(editingRole)}
                  <h3 className="text-sm font-semibold text-gray-800 capitalize">{editingRole} Permissions</h3>
                  <span className="text-xs text-gray-400 ml-1">
                    ({enabledCount(editingRole)}/{PERMISSION_DEFS.length} enabled)
                  </span>
                </div>
                {isAdmin && (
                  <div className="flex items-center gap-2">
                    <button onClick={() => { enableAll(editingRole); showSaved(); }}
                      className="px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors">
                      Enable All
                    </button>
                    <button onClick={() => { disableAll(editingRole); showSaved(); }}
                      className="px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                      Disable All
                    </button>
                    {permSaved && (
                      <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium animate-pulse">
                        <CheckCircle size={14} /> Saved
                      </span>
                    )}
                  </div>
                )}
              </div>

              
              <div className="divide-y divide-gray-100">
                {GROUPS.map(group => {
                  const permsInGroup = PERMISSION_DEFS.filter(p => p.group === group);
                  return (
                    <div key={group}>
                      <div className="px-5 py-2.5 bg-gray-50">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{group}</p>
                      </div>
                      {permsInGroup.map(perm => {
                        const enabled = rolePermissions[editingRole][perm.key];
                        const isLocked = editingRole === 'admin' && perm.key === 'manage_users';
                        const isHovered = hoveredPerm === perm.key;
                        return (
                          <div
                            key={perm.key}
                            className={`flex items-center justify-between px-5 py-3.5 transition-colors
                              ${isHovered ? 'bg-gray-50' : ''}`}
                            onMouseEnter={() => setHoveredPerm(perm.key)}
                            onMouseLeave={() => setHoveredPerm(null)}
                          >
                            <div className="flex-1 min-w-0 mr-4">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-medium text-gray-800">{perm.label}</p>
                                {isLocked && (
                                  <span className="px-1.5 py-0.5 bg-gray-200 text-gray-500 text-[10px] font-medium rounded">
                                    LOCKED
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-400 mt-0.5">{perm.description}</p>
                            </div>
                            <div>
                              {isAdmin ? (
                                <button
                                  onClick={() => {
                                    if (isLocked) return;
                                    togglePermission(editingRole, perm.key);
                                    showSaved();
                                  }}
                                  disabled={isLocked}
                                  className={`relative flex items-center w-11 h-6 rounded-full transition-colors
                                    ${isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                    ${enabled ? 'bg-emerald-500' : 'bg-gray-300'}`}
                                >
                                  <span className={`absolute w-4.5 h-4.5 bg-white rounded-full shadow transition-transform
                                    ${enabled ? 'translate-x-5.5' : 'translate-x-0.5'}`}
                                    style={{ width: '18px', height: '18px', transform: enabled ? 'translateX(22px)' : 'translateX(2px)' }}
                                  />
                                </button>
                              ) : (
                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium
                                  ${enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                                  {enabled ? 'Allowed' : 'Denied'}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-800">Permissions Comparison Matrix</h3>
              <p className="text-xs text-gray-400 mt-0.5">Overview of all permissions across all roles</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Permission</th>
                    <th className="text-center py-3 px-4 font-medium text-red-600 w-28">
                      <div className="flex items-center justify-center gap-1"><ShieldAlert size={14} /> Admin</div>
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-blue-600 w-28">
                      <div className="flex items-center justify-center gap-1"><ShieldCheck size={14} /> Manager</div>
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-500 w-28">
                      <div className="flex items-center justify-center gap-1"><Shield size={14} /> Cashier</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {GROUPS.map(group => (
                    <>
                      <tr key={`group-${group}`}>
                        <td colSpan={4} className="px-4 py-2 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          {group}
                        </td>
                      </tr>
                      {PERMISSION_DEFS.filter(p => p.group === group).map(perm => (
                        <tr key={perm.key} className="border-b border-gray-50 hover:bg-gray-50/50">
                          <td className="py-2.5 px-4 text-gray-700">
                            <p className="font-medium text-sm">{perm.label}</p>
                          </td>
                          {(['admin', 'manager', 'cashier'] as const).map(role => {
                            const enabled = rolePermissions[role][perm.key];
                            const isLocked = role === 'admin' && perm.key === 'manage_users';
                            return (
                              <td key={role} className="py-2.5 px-4 text-center">
                                {isAdmin && !isLocked ? (
                                  <button
                                    onClick={() => { togglePermission(role, perm.key); showSaved(); }}
                                    className="mx-auto flex items-center justify-center"
                                  >
                                    {enabled ? (
                                      <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center hover:bg-emerald-200 transition-colors">✓</span>
                                    ) : (
                                      <span className="w-7 h-7 rounded-lg bg-red-50 text-red-400 flex items-center justify-center hover:bg-red-100 transition-colors">✕</span>
                                    )}
                                  </button>
                                ) : (
                                  enabled ? (
                                    <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">✓</span>
                                  ) : (
                                    <span className="w-7 h-7 rounded-lg bg-red-50 text-red-400 flex items-center justify-center mx-auto">✕</span>
                                  )
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-50 border-t border-gray-200">
                    <td className="py-2.5 px-4 font-semibold text-gray-700 text-sm">Total Enabled</td>
                    {(['admin', 'manager', 'cashier'] as const).map(role => (
                      <td key={role} className="py-2.5 px-4 text-center font-bold text-gray-700">
                        {enabledCount(role)}/{PERMISSION_DEFS.length}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit User' : 'Add User'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
            <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value as User['role'] })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
              <option value="admin">Administrator</option>
              <option value="manager">Manager</option>
              <option value="cashier">Cashier</option>
            </select>
           
            <div className="mt-2 bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-medium text-gray-500 mb-1.5">This role has access to:</p>
              <div className="flex flex-wrap gap-1">
                {PERMISSION_DEFS.filter(p => rolePermissions[form.role][p.key]).map(p => (
                  <span key={p.key} className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-medium rounded-full">{p.label}</span>
                ))}
                {PERMISSION_DEFS.filter(p => !rolePermissions[form.role][p.key]).length > 0 && (
                  <span className="px-2 py-0.5 bg-red-50 text-red-500 text-[10px] font-medium rounded-full">
                    +{PERMISSION_DEFS.filter(p => !rolePermissions[form.role][p.key]).length} restricted
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="isActive" checked={form.isActive}
              onChange={e => setForm({ ...form, isActive: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
            <label htmlFor="isActive" className="text-sm text-gray-700">Active User</label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit"
              className="px-6 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">
              {editing ? 'Update User' : 'Add User'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
