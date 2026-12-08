import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Layers,
  DollarSign,
  Star,
  PlusCircle,
  Clock,
  CheckCircle2,
  ExternalLink,
  Code2,
  Send,
  MessageSquare,
  Building2,
} from 'lucide-react';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';
import PortfolioCard from '../../components/freelancer/PortfolioCard';
import ClientCard from '../../components/clients/ClientCard';
import Modal from '../../components/common/Modal';
import Alert from '../../components/common/Alert';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

const FreelancerDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('contracts'); // 'contracts', 'proposals', 'showcase', 'clients'
  const [profile, setProfile] = useState(null);
  const [contracts, setContracts] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [showcaseProjects, setShowcaseProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedClient, setSelectedClient] = useState(null);
  const [connectMessage, setConnectMessage] = useState('');
  const [sendingConnect, setSendingConnect] = useState(false);
  const [connectError, setConnectError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [profileRes, contractsRes, proposalsRes, showcaseRes, clientsRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/contracts'),
        api.get('/proposals/my'),
        api.get('/projects/my/showcase'),
        api.get('/clients?limit=12'),
      ]);

      if (profileRes.data.success) {
        setProfile(profileRes.data.user?.profile);
      }
      if (contractsRes.data.success) {
        setContracts(contractsRes.data.projects || []);
      }
      if (proposalsRes.data.success) {
        setProposals(proposalsRes.data.proposals || []);
      }
      if (showcaseRes.data.success) {
        setShowcaseProjects(showcaseRes.data.projects || []);
      }
      if (clientsRes.data.success) {
        setClients(clientsRes.data.clients || []);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeleteShowcase = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await api.delete(`/projects/${projectId}`);
      showToast('Project deleted successfully');
      setShowcaseProjects((prev) => prev.filter((p) => p._id !== projectId));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete', 'error');
    }
  };

  if (loading) {
    return (
      <div className="py-32">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
            alt={user?.name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-white/40 shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black">{user?.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20">Freelancer</span>
            </div>
            <p className="text-xs text-primary-100 mt-0.5">
              {profile?.title || 'Full-Stack Software Engineer'} • {profile?.location || 'Remote'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/clients"
            className="px-4 py-2.5 rounded-xl bg-white text-primary-700 font-bold text-xs hover:bg-slate-50 transition shadow-sm"
          >
            Discover & Connect Clients
          </Link>
          <Link
            to="/jobs"
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-xs transition"
          >
            Browse Open Jobs
          </Link>
          <Link
            to="/profile"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs transition"
          >
            Edit Profile
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 block">Total Earnings</span>
          <span className="text-2xl font-black text-emerald-600 mt-1 block">
            ${profile?.totalEarnings?.toLocaleString() || 0}
          </span>
          <span className="text-[11px] text-slate-400">Escrow released</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 block">Active Contracts</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {contracts.filter((c) => c.status === 'active' || c.status === 'in_review').length}
          </span>
          <span className="text-[11px] text-slate-400">In production</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 block">Pending Proposals</span>
          <span className="text-2xl font-black text-primary-600 mt-1 block">
            {proposals.filter((p) => p.status === 'pending').length}
          </span>
          <span className="text-[11px] text-slate-400">Awaiting client decision</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 block">Client Rating</span>
          <span className="text-2xl font-black text-amber-500 mt-1 block flex items-center gap-1">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            {profile?.rating?.toFixed(1) || '5.0'}
          </span>
          <span className="text-[11px] text-slate-400">{profile?.totalReviews || 0} reviews</span>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('contracts')}
          className={`py-2 px-4 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
            activeTab === 'contracts'
              ? 'bg-primary-50 text-primary-600 border border-primary-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Active Contracts ({contracts.length})
        </button>

        <button
          onClick={() => setActiveTab('proposals')}
          className={`py-2 px-4 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
            activeTab === 'proposals'
              ? 'bg-primary-50 text-primary-600 border border-primary-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Send className="w-4 h-4" />
          My Proposals ({proposals.length})
        </button>

        <button
          onClick={() => setActiveTab('showcase')}
          className={`py-2 px-4 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
            activeTab === 'showcase'
              ? 'bg-primary-50 text-primary-600 border border-primary-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Code2 className="w-4 h-4" />
          Showcase Projects ({showcaseProjects.length})
        </button>

        <button
          onClick={() => setActiveTab('clients')}
          className={`py-2 px-4 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
            activeTab === 'clients'
              ? 'bg-primary-50 text-primary-600 border border-primary-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Connect with Clients ({clients.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'contracts' && (
        <div className="space-y-4">
          {contracts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-800">No active contracts yet</h3>
              <p className="text-xs text-slate-500 mt-1">
                Browse open jobs and submit proposals to land your next paid contract!
              </p>
              <Link
                to="/jobs"
                className="mt-4 inline-block px-4 py-2 rounded-xl bg-primary-600 text-white font-semibold text-xs hover:bg-primary-700 transition"
              >
                Browse Open Jobs
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {contracts.map((c) => (
                <div
                  key={c._id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-primary-600">
                        {c.status}
                      </span>
                      <span className="font-bold text-emerald-600 text-base">${c.budget}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 line-clamp-1">{c.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{c.description}</p>

                    {/* Milestones count */}
                    <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{c.milestones?.length || 0} Milestones</span>
                      <span>•</span>
                      <span>
                        {c.milestones?.filter((m) => m.status === 'approved').length || 0} Completed
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={c.client?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80'}
                        alt={c.client?.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="text-xs font-medium text-slate-700">{c.client?.name}</span>
                    </div>

                    <Link
                      to={`/projects/contract/${c._id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
                    >
                      Open Workspace →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'proposals' && (
        <div className="space-y-4">
          {proposals.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
              <Send className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-800">No proposals submitted</h3>
              <p className="text-xs text-slate-500 mt-1">Explore client postings and send bids.</p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
              {proposals.map((prop) => (
                <div key={prop._id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <Link
                      to={`/jobs/${prop.job?._id}`}
                      className="text-base font-bold text-slate-900 hover:text-primary-600 transition"
                    >
                      {prop.job?.title || 'Job Posting'}
                    </Link>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      Client: <strong>{prop.job?.client?.name || 'Company'}</strong> • Submitted on{' '}
                      {new Date(prop.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-6 shrink-0">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Your Bid</span>
                      <span className="text-sm font-bold text-emerald-600">${prop.bidAmount}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Delivery</span>
                      <span className="text-sm font-semibold text-slate-800">{prop.estimatedDays} days</span>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        prop.status === 'accepted'
                          ? 'bg-emerald-50 text-emerald-700'
                          : prop.status === 'rejected'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {prop.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'showcase' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Showcase Your Work</h3>
            <Link
              to="/projects"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-600 text-white font-bold text-xs hover:bg-primary-700 transition"
            >
              <PlusCircle className="w-4 h-4" /> Add Showcase Project
            </Link>
          </div>

          {showcaseProjects.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
              <Code2 className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-800">No showcase projects published</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Showcasing projects is the fastest way to get discovered by clients searching for talent.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {showcaseProjects.map((p) => (
                <PortfolioCard
                  key={p._id}
                  project={{ ...p, freelancer: user }}
                  showActions={true}
                  onDelete={handleDeleteShowcase}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'clients' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Clients Looking for Talent</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Browse client organizations and send a direct connection message if you are willing to collaborate.
              </p>
            </div>
            <Link
              to="/clients"
              className="text-xs font-bold text-primary-600 hover:underline"
            >
              View Full Client Directory →
            </Link>
          </div>

          {clients.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-800">No clients available yet</h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clients.map((c) => (
                <ClientCard
                  key={c._id}
                  client={c}
                  onConnectClick={(client) => {
                    setSelectedClient(client);
                    setConnectMessage(
                      `Hi ${client.user?.name?.split(' ')[0] || 'there'}, I'd love to connect with ${
                        client.companyName || 'your team'
                      } regarding potential freelance opportunities.`
                    );
                    setConnectError('');
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Connect with Client Modal */}
      <Modal
        isOpen={!!selectedClient}
        onClose={() => setSelectedClient(null)}
        title={`Connect with ${selectedClient?.user?.name || 'Client'}`}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!connectMessage.trim() || !selectedClient) return;
            setSendingConnect(true);
            setConnectError('');
            try {
              const recipientId = selectedClient.user?._id || selectedClient.user;
              const res = await api.post('/messages', {
                recipientId,
                content: connectMessage.trim(),
              });
              if (res.data.success) {
                showToast(`Connection message sent to ${selectedClient.user?.name}!`);
                setSelectedClient(null);
                navigate(`/messages?userId=${recipientId}`);
              }
            } catch (err) {
              setConnectError(err.response?.data?.message || 'Failed to send message');
            } finally {
              setSendingConnect(false);
            }
          }}
          className="space-y-4"
        >
          <p className="text-xs text-slate-500">
            Introduce yourself to{' '}
            <strong className="text-slate-800">
              {selectedClient?.companyName || selectedClient?.user?.name}
            </strong>
            .
          </p>
          {connectError && (
            <Alert type="danger" message={connectError} onClose={() => setConnectError('')} />
          )}
          <textarea
            rows="4"
            required
            value={connectMessage}
            onChange={(e) => setConnectMessage(e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 leading-relaxed"
          />
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSelectedClient(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sendingConnect}
              className="px-5 py-2 rounded-xl bg-primary-600 text-white text-xs font-semibold hover:bg-primary-700 disabled:opacity-50 transition"
            >
              {sendingConnect ? 'Sending...' : 'Send Connection Message'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FreelancerDashboard;
