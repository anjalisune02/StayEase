import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  TrendingUp,
  Building2,
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Check,
  X,
  CreditCard,
  Star,
  Activity,
  Calendar,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api } from '../api/client';
import { formatPrice, formatDate } from '../utils/formatters';
import { useToast } from '../utils/toast';

export const AdminDashboard: React.FC = () => {
  const { success, error } = useToast();

  const [activeTab, setActiveTab] = useState<'kpi' | 'approvals' | 'users' | 'bookings'>('kpi');
  const [analytics, setAnalytics] = useState<any>(null);
  const [hotels, setHotels] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');

  useEffect(() => {
    loadAdminData();
  }, [activeTab]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'kpi' || activeTab === 'bookings') {
        const { data } = await api.get('/admin/analytics');
        setAnalytics(data.data);
      } else if (activeTab === 'approvals') {
        const { data } = await api.get('/admin/hotels');
        setHotels(data.hotels);
      } else if (activeTab === 'users') {
        const { data } = await api.get(`/admin/users?search=${encodeURIComponent(userSearch)}`);
        setUsers(data.users);
      }
    } catch (err) {
      console.error(err);
      error('Could not load administrative data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveHotel = async (hotelId: string, isApproved: boolean) => {
    try {
      await api.patch(`/admin/hotels/${hotelId}/approve`, { isApproved });
      success(isApproved ? 'Hotel approved and published live!' : 'Hotel listing marked unapproved');
      setHotels((prev) =>
        prev.map((h) => (h.id === hotelId ? { ...h, isApproved } : h))
      );
    } catch {
      error('Failed to update hotel approval status');
    }
  };

  const handleSuspendUser = async (userId: string, isSuspended: boolean) => {
    try {
      await api.patch(`/admin/users/${userId}/suspend`, { isSuspended });
      success(isSuspended ? 'User account suspended' : 'User account reactivated');
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isSuspended } : u))
      );
    } catch {
      error('Failed to change user suspension');
    }
  };

  const kpi = analytics?.kpi || {
    totalRevenue: 420000,
    totalUsers: 78,
    totalHotels: 10,
    totalBookings: 98,
    pendingApprovals: 2,
  };

  return (
    <div className="dashboard-shell page-enter mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="dashboard-sidebar h-fit rounded-[1.75rem] p-3 lg:sticky lg:top-28">
          <div className="mb-3 px-3 py-2">
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-200">Control console</span>
            <p className="mt-1 text-sm font-extrabold text-white">StayEase Admin</p>
          </div>
          <div className="space-y-1">
            {[
              { id: 'kpi', label: 'Platform Metrics', icon: Activity },
              { id: 'approvals', label: 'Hotel Approvals', icon: Building2 },
              { id: 'users', label: 'User Governance', icon: Users },
              { id: 'bookings', label: 'Live Reservations', icon: Calendar },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-all ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-emerald-50/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-emerald-700' : ''}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </aside>
        <main className="min-w-0 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 block">
            Platform Master Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            StayEase Administration
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            System health, approval workflow, user permissions, and compliance moderation.
          </p>
        </div>

      </div>

      {/* TAB: PLATFORM METRICS */}
      {activeTab === 'kpi' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Gross Volume</span>
              <span className="text-xl font-black text-slate-900 block">{formatPrice(kpi.totalRevenue)}</span>
              <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> All gateways
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Registered Users</span>
              <span className="text-xl font-black text-slate-900 block">{kpi.totalUsers}</span>
              <span className="text-[10px] text-slate-500 font-medium">Customers & Owners</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Listed Hotels</span>
              <span className="text-xl font-black text-slate-900 block">{kpi.totalHotels}</span>
              <span className="text-[10px] text-slate-500 font-medium">Pan-India catalog</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Bookings Executed</span>
              <span className="text-xl font-black text-slate-900 block">{kpi.totalBookings}</span>
              <span className="text-[10px] text-emerald-600 font-semibold">Zero Double-Bookings</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pending Approvals</span>
              <span className="text-xl font-black text-amber-600 block">{kpi.pendingApprovals}</span>
              <span className="text-[10px] text-slate-500 font-medium">Requires verification</span>
            </div>
          </div>

          {/* Monthly Growth Chart */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">
                Monthly Booking Volume & User Acquisitions
              </h3>
              <span className="text-xs text-slate-400 font-semibold">FY 2026 Platform Trend</span>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.charts?.monthlyTrends || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="bookings" fill="#10b981" radius={[6, 6, 0, 0]} name="Completed Bookings" />
                  <Bar dataKey="users" fill="#6366f1" radius={[6, 6, 0, 0]} name="New Travelers" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB: HOTEL APPROVALS */}
      {activeTab === 'approvals' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Property Approvals Pipeline</h2>
              <p className="text-xs text-slate-500">Verify property standards, address authenticity, and star ratings</p>
            </div>
            <span className="text-xs text-slate-500 font-semibold">{hotels.length} Properties</span>
          </div>

          <div className="space-y-4">
            {hotels.map((h) => (
              <div
                key={h.id}
                className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        h.isApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {h.isApproved ? 'Approved' : 'Pending Verification'}
                    </span>
                    <h4 className="font-extrabold text-sm text-slate-900">{h.name}</h4>
                  </div>
                  <p className="text-xs text-slate-500">
                    Location: {h.city}, {h.state} • Owner: {h.owner?.name} ({h.owner?.email})
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {h.isApproved ? (
                    <button
                      onClick={() => handleApproveHotel(h.id, false)}
                      className="px-3.5 py-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold transition-colors"
                    >
                      Revoke Approval
                    </button>
                  ) : (
                    <button
                      onClick={() => handleApproveHotel(h.id, true)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve & Publish</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: USER GOVERNANCE */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">User Management & Moderation</h2>
              <p className="text-xs text-slate-500">Audit user roles, active status, and account suspension</p>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadAdminData()}
                placeholder="Search user by name or email..."
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              />
              <button
                onClick={loadAdminData}
                className="px-3 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
              >
                Search
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">User</th>
                    <th className="p-3.5">Email</th>
                    <th className="p-3.5">Role</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Governance Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-bold text-slate-900">{u.name}</td>
                      <td className="p-3.5 font-mono text-slate-600">{u.email}</td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            u.isSuspended
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {u.isSuspended ? 'Suspended' : 'Active'}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {u.role !== 'ADMIN' && (
                          <button
                            onClick={() => handleSuspendUser(u.id, !u.isSuspended)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                              u.isSuspended
                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                            }`}
                          >
                            {u.isSuspended ? 'Reactivate User' : 'Suspend Account'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: LIVE RESERVATIONS */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-900">Recent Platform Transactions</h2>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Booking ID</th>
                    <th className="p-3.5">Guest</th>
                    <th className="p-3.5">Hotel Destination</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {(analytics?.recentBookings || []).map((b: any) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-mono font-bold text-slate-900">{b.bookingNumber}</td>
                      <td className="p-3.5">{b.user?.name}</td>
                      <td className="p-3.5 font-semibold">{b.hotel?.name} ({b.hotel?.city})</td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {b.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right font-bold text-emerald-700">{formatPrice(b.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
        </main>
      </div>
    </div>
  );
};
