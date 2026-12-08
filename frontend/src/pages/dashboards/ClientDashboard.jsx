import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Layers,
  DollarSign,
  PlusCircle,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Users,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

const ClientDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();

  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs', 'contracts', 'payments'
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchClientData = async () => {
    setLoading(true);
    try {
      const [profileRes, jobsRes, contractsRes, paymentsRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/jobs/my/posted'),
        api.get('/contracts'),
        api.get('/payments'),
      ]);

      if (profileRes.data.success) {
        setProfile(profileRes.data.user?.profile);
      }
      if (jobsRes.data.success) {
        setJobs(jobsRes.data.jobs || []);
      }
      if (contractsRes.data.success) {
        setContracts(contractsRes.data.projects || []);
      }
      if (paymentsRes.data.success) {
        setPayments(paymentsRes.data.payments || []);
      }
    } catch (err) {
      console.error('Error fetching client dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientData();
  }, []);

  const handleReleaseEscrow = async (paymentId) => {
    if (!window.confirm('Release this milestone payment from escrow to the freelancer?')) return;
    try {
      const res = await api.post(`/payments/${paymentId}/release`);
      if (res.data.success) {
        showToast('Payment successfully released to freelancer!');
        fetchClientData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to release payment', 'error');
    }
  };

  if (loading) {
    return (
      <div className="py-32">
        <Spinner size="lg" />
      </div>
    );
  }

  const escrowHeldTotal = payments
    .filter((p) => p.status === 'held_in_escrow')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'}
            alt={user?.name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-700 shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black">{user?.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/30 text-indigo-300">
                Client Organization
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              {profile?.companyName || 'Independent Enterprise'} • {profile?.location || 'USA'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/post-job"
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary-600 text-white font-bold text-xs hover:bg-primary-700 transition shadow-md"
          >
            <PlusCircle className="w-4 h-4" /> Post a Job
          </Link>
          <Link
            to="/freelancers"
            className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"
          >
            Discover Freelancers
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 block">Total Jobs Posted</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{jobs.length}</span>
          <span className="text-[11px] text-slate-400">{jobs.filter((j) => j.status === 'open').length} currently active</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 block">Active Contracts</span>
          <span className="text-2xl font-black text-indigo-600 mt-1 block">
            {contracts.filter((c) => c.status === 'active' || c.status === 'in_review').length}
          </span>
          <span className="text-[11px] text-slate-400">Under development</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 block">In Escrow Protection</span>
          <span className="text-2xl font-black text-amber-600 mt-1 block">
            ${escrowHeldTotal.toLocaleString()}
          </span>
          <span className="text-[11px] text-slate-400">Held until milestone approval</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 block">Total Spent to Date</span>
          <span className="text-2xl font-black text-emerald-600 mt-1 block">
            ${profile?.totalSpent?.toLocaleString() || 0}
          </span>
          <span className="text-[11px] text-slate-400">Paid to freelancers</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('jobs')}
          className={`py-2 px-4 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
            activeTab === 'jobs'
              ? 'bg-primary-50 text-primary-600 border border-primary-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Briefcase className="w-4 h-4" /> My Posted Jobs ({jobs.length})
        </button>

        <button
          onClick={() => setActiveTab('contracts')}
          className={`py-2 px-4 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
            activeTab === 'contracts'
              ? 'bg-primary-50 text-primary-600 border border-primary-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-4 h-4" /> Active Hires & Contracts ({contracts.length})
        </button>

        <button
          onClick={() => setActiveTab('payments')}
          className={`py-2 px-4 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
            activeTab === 'payments'
              ? 'bg-primary-50 text-primary-600 border border-primary-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> Escrow & Payments ({payments.length})
        </button>
      </div>

      {/* Tab 1: My Posted Jobs */}
      {activeTab === 'jobs' && (
        <div className="space-y-4">
          {jobs.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-800">No jobs posted yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Create your first job listing to start receiving proposals from top freelancers.
              </p>
              <Link
                to="/post-job"
                className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-primary-600 text-white font-bold text-xs hover:bg-primary-700 transition"
              >
                Post a Job Now
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
              {jobs.map((job) => (
                <div key={job._id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600">
                        {job.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          job.status === 'open'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>
                    <Link
                      to={`/jobs/${job._id}`}
                      className="text-base font-bold text-slate-900 hover:text-primary-600 transition block"
                    >
                      {job.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      Target Budget: <strong>${job.budget}</strong> • Posted{' '}
                      {new Date(job.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <Link
                      to={`/jobs/${job._id}`}
                      className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition flex items-center gap-1.5"
                    >
                      Review Proposals ({job.proposalsCount || 0})
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Active Contracts */}
      {activeTab === 'contracts' && (
        <div className="space-y-4">
          {contracts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
              <Layers className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-800">No active contracts</h3>
              <p className="text-xs text-slate-500 mt-1">
                When you accept a freelancer proposal, the active project will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {contracts.map((c) => (
                <div key={c._id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase text-primary-600 tracking-wider">
                        {c.status}
                      </span>
                      <span className="font-bold text-emerald-600 text-base">${c.budget}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 line-clamp-1">{c.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{c.description}</p>

                    <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{c.milestones?.length || 0} Milestones</span>
                      <span>•</span>
                      <span>
                        {c.milestones?.filter((m) => m.status === 'approved').length || 0} Approved
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={c.freelancer?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80'}
                        alt={c.freelancer?.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="text-xs font-semibold text-slate-800">{c.freelancer?.name}</span>
                    </div>

                    <Link
                      to={`/projects/contract/${c._id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
                    >
                      Workspace & Deliverables →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Escrow & Payments Ledger */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Escrow Transaction History</h3>
              <span className="text-xs font-semibold text-slate-500">
                Platform Escrow Protection Active
              </span>
            </div>

            {payments.length === 0 ? (
              <p className="text-xs text-slate-400 py-10 text-center">No payment transactions found.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <div key={p._id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{p.milestoneTitle}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Freelancer: <strong>{p.freelancer?.name}</strong> • Transaction:{' '}
                        <code className="text-slate-700">{p.transactionId}</code>
                      </p>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <span className="text-base font-bold text-slate-900">${p.amount}</span>
                        <span className="block text-[10px] text-slate-400">
                          (Net: ${p.netAmount})
                        </span>
                      </div>

                      {p.status === 'held_in_escrow' ? (
                        <button
                          onClick={() => handleReleaseEscrow(p._id)}
                          className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shadow-sm transition"
                        >
                          Release Payment
                        </button>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-50 text-emerald-700">
                          Released
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;
