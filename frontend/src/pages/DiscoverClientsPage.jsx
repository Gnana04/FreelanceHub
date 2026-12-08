import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, Building2 } from 'lucide-react';
import api from '../services/api';
import ClientCard from '../components/clients/ClientCard';
import Spinner from '../components/common/Spinner';
import Pagination from '../components/common/Pagination';
import Modal from '../components/common/Modal';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const DiscoverClientsPage = () => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [clients, setClients] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('All');
  const [sort, setSort] = useState('rating');
  const [page, setPage] = useState(1);

  // Connect modal state
  const [selectedClient, setSelectedClient] = useState(null);
  const [connectMessage, setConnectMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [connectError, setConnectError] = useState('');

  const industries = ['All', 'FinTech', 'E-Commerce', 'Healthcare', 'Technology'];

  const fetchClients = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (industry && industry !== 'All') params.append('industry', industry);
      if (sort) params.append('sort', sort);
      params.append('page', page);
      params.append('limit', 9);

      const res = await api.get(`/clients?${params.toString()}`);
      if (res.data.success) {
        setClients(res.data.clients || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error('Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [page, sort, industry]);

  const handleResetFilters = () => {
    setSearch('');
    setIndustry('All');
    setSort('rating');
    setPage(1);
  };

  const handleOpenConnectModal = (client) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSelectedClient(client);
    setConnectMessage(
      `Hi ${client.user?.name?.split(' ')[0] || 'there'}, I reviewed ${
        client.companyName || 'your organization'
      } on FreelanceHub and would love to connect regarding upcoming engineering work.`
    );
    setConnectError('');
  };

  const handleSendConnect = async (e) => {
    e.preventDefault();
    if (!connectMessage.trim() || !selectedClient) return;

    setSending(true);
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
        setConnectMessage('');
        navigate(`/messages?userId=${recipientId}`);
      }
    } catch (err) {
      setConnectError(err.response?.data?.message || 'Failed to send connection message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 uppercase tracking-wider mb-2">
          <Building2 className="w-4 h-4" /> Client Network
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Discover & Connect with Clients
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Explore active hiring companies, inspect their open projects, and connect directly if you are willing to collaborate.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-1 space-y-6 bg-white p-6 rounded-2xl border border-slate-200 h-fit shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-primary-600" /> Filter Clients
            </span>
            <button
              onClick={handleResetFilters}
              className="text-xs text-primary-600 hover:text-primary-800 flex items-center gap-1 font-semibold"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Search Keyword
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Company, client, or location..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Industry</label>
            <div className="flex flex-wrap gap-1.5">
              {industries.map((ind) => (
                <button
                  key={ind}
                  type="button"
                  onClick={() => {
                    setIndustry(ind);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                    industry === ind
                      ? 'bg-primary-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => {
              setPage(1);
              fetchClients();
            }}
            className="w-full py-2.5 rounded-xl bg-primary-600 text-white font-bold text-xs hover:bg-primary-700 transition shadow-sm"
          >
            Apply Filters
          </button>
        </aside>

        {/* Results */}
        <main className="lg:col-span-3 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-sm font-semibold text-slate-700">
              Showing <strong className="text-slate-900">{clients.length}</strong> of{' '}
              <strong className="text-slate-900">{total}</strong> clients
            </span>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Sort By:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="py-1.5 px-3 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="rating">Highest Rated</option>
                <option value="jobs">Most Jobs Posted</option>
                <option value="spent">Highest Total Spent</option>
                <option value="newest">Newest Clients</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-20">
              <Spinner size="lg" />
            </div>
          ) : clients.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 p-8">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No clients found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Try clearing your filters or searching with another keyword.
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-4 px-4 py-2 rounded-xl bg-primary-50 text-primary-600 text-xs font-bold hover:bg-primary-100 transition"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {clients.map((client) => (
                <ClientCard
                  key={client._id}
                  client={client}
                  onConnectClick={handleOpenConnectModal}
                />
              ))}
            </div>
          )}

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(newPage) => setPage(newPage)}
          />
        </main>
      </div>

      {/* Connect Modal */}
      <Modal
        isOpen={!!selectedClient}
        onClose={() => setSelectedClient(null)}
        title={`Connect with ${selectedClient?.user?.name || 'Client'}`}
      >
        <form onSubmit={handleSendConnect} className="space-y-4">
          <p className="text-xs text-slate-500">
            Introduce yourself to{' '}
            <strong className="text-slate-800">
              {selectedClient?.companyName || selectedClient?.user?.name}
            </strong>{' '}
            and share how you can help with their projects.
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
              disabled={sending}
              className="px-5 py-2 rounded-xl bg-primary-600 text-white text-xs font-semibold hover:bg-primary-700 disabled:opacity-50 transition"
            >
              {sending ? 'Sending...' : 'Send Connection Message'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DiscoverClientsPage;
