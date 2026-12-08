import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  DollarSign,
  Clock,
  Briefcase,
  Building,
  CheckCircle2,
  Users,
  Send,
  Star,
  ShieldCheck,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api';
import Spinner from '../components/common/Spinner';
import Badge from '../components/common/Badge';
import StarRating from '../components/common/StarRating';
import ProposalModal from '../components/jobs/ProposalModal';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const JobDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated, isFreelancer, isClient, isAdmin } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [clientProfile, setClientProfile] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchJobData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/jobs/${id}`);
      if (res.data.success) {
        setJob(res.data.job);
        setClientProfile(res.data.clientProfile);
      }

      // If user is the job owner or admin, fetch proposals
      if (
        user &&
        res.data.job &&
        (user._id === res.data.job.client?._id || user._id === res.data.job.client || user.role === 'admin')
      ) {
        const propRes = await api.get(`/proposals/job/${id}`);
        if (propRes.data.success) {
          setProposals(propRes.data.proposals);
        }
      }
    } catch (err) {
      console.error('Error fetching job details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobData();
  }, [id, user]);

  const isJobOwner =
    user && job && (user._id === job.client?._id || user._id === job.client || user.role === 'admin');

  // Handle Accept/Hire proposal
  const handleProposalAction = async (proposalId, status) => {
    if (status === 'accepted' && !window.confirm('Are you sure you want to hire this freelancer and fund project escrow?')) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.put(`/proposals/${proposalId}/status`, { status });
      if (res.data.success) {
        showToast(
          status === 'accepted'
            ? 'Freelancer hired! Contract project created in Escrow.'
            : 'Proposal rejected.'
        );
        if (status === 'accepted' && res.data.project) {
          navigate(`/projects/contract/${res.data.project._id}`);
        } else {
          fetchJobData();
        }
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update proposal', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-32">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center">
        <h2 className="text-xl font-bold text-slate-800">Job Posting Not Found</h2>
        <Link to="/jobs" className="mt-4 inline-block text-sm font-semibold text-primary-600 hover:underline">
          ← Back to All Jobs
        </Link>
      </div>
    );
  }

  const client = job.client || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Breadcrumb & Status */}
      <div className="flex items-center justify-between">
        <Link to="/jobs" className="text-xs font-semibold text-slate-500 hover:text-primary-600">
          ← Back to Job Postings
        </Link>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            job.status === 'open'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : job.status === 'in-progress'
              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          {job.status === 'in-progress' ? 'Hired / In Progress' : job.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Job Description & Proposals */}
        <div className="lg:col-span-2 space-y-8">
          {/* Main Job Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-bold text-primary-600 uppercase tracking-wider">
                {job.category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                {job.title}
              </h1>
              <p className="text-xs text-slate-400 mt-2">
                Posted on {new Date(job.createdAt).toLocaleDateString()}
              </p>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center">
              <div>
                <span className="text-xs text-slate-400 block font-medium">Budget</span>
                <span className="text-xl font-bold text-emerald-600">${job.budget}</span>
                <span className="text-[11px] text-slate-400 block capitalize">({job.budgetType})</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block font-medium">Duration</span>
                <span className="text-base font-bold text-slate-800">{job.duration}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block font-medium">Experience</span>
                <span className="text-base font-bold text-slate-800">{job.experienceLevel}</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-3">Project Requirements</h3>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {/* Required Skills */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3">Skills & Expertise</h3>
              <div className="flex flex-wrap gap-2">
                {(job.skillsRequired || []).map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* If Owner: Received Proposals List */}
          {isJobOwner && (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Proposals Received ({proposals.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Review developer bids, inspect portfolios, and hire your engineer.
                  </p>
                </div>
              </div>

              {proposals.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  No proposals submitted for this job yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 space-y-4">
                  {proposals.map((prop) => (
                    <div key={prop._id} className="pt-4 first:pt-0 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={prop.freelancer?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                            alt={prop.freelancer?.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <Link
                              to={`/freelancers/${prop.freelancer?._id}`}
                              className="text-sm font-bold text-slate-900 hover:text-primary-600 transition"
                            >
                              {prop.freelancer?.name}
                            </Link>
                            <p className="text-xs text-slate-500">
                              {prop.freelancerProfile?.title || 'Full-Stack Developer'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs font-semibold">
                          <div>
                            <span className="text-slate-400 block text-[10px]">Bid</span>
                            <span className="text-emerald-600 text-sm font-bold">${prop.bidAmount}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">Delivery</span>
                            <span className="text-slate-700">{prop.estimatedDays} days</span>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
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

                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs text-slate-700 leading-relaxed">
                        <p className="font-semibold text-slate-900 mb-1">Cover Letter:</p>
                        {prop.coverLetter}
                      </div>

                      {/* Hire Actions if pending */}
                      {prop.status === 'pending' && job.status === 'open' && (
                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            onClick={() => handleProposalAction(prop._id, 'rejected')}
                            disabled={actionLoading}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs hover:bg-slate-50 transition"
                          >
                            Decline
                          </button>
                          <button
                            onClick={() => handleProposalAction(prop._id, 'accepted')}
                            disabled={actionLoading}
                            className="px-4 py-1.5 rounded-xl bg-primary-600 text-white font-bold text-xs hover:bg-primary-700 shadow-sm transition"
                          >
                            Accept & Hire Freelancer
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Client Profile & Apply Trigger */}
        <div className="space-y-6">
          {/* Action Box for Freelancers */}
          {(!isJobOwner || isFreelancer) && job.status === 'open' && (
            <div className="bg-gradient-to-tr from-primary-600 to-indigo-700 rounded-3xl p-6 text-white shadow-lg space-y-4">
              <h3 className="text-lg font-bold">Interested in this project?</h3>
              <p className="text-xs text-primary-100 leading-relaxed">
                Submit your pitch with your bid amount and estimated timeline. If accepted, milestone funds are held in Escrow.
              </p>
              <button
                onClick={() => {
                  if (!isAuthenticated) navigate('/login');
                  else setApplyModalOpen(true);
                }}
                className="w-full py-3 px-4 rounded-xl bg-white text-primary-700 font-bold text-sm hover:bg-slate-50 transition shadow-md flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Submit a Proposal
              </button>
            </div>
          )}

          {/* About the Client Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              About the Client
            </h3>

            <div className="flex items-center gap-3">
              <img
                src={client.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                alt={client.name}
                className="w-12 h-12 rounded-2xl object-cover border border-slate-100"
              />
              <div>
                <h4 className="text-sm font-bold text-slate-900">{client.name}</h4>
                <p className="text-xs text-slate-500">
                  {clientProfile?.companyName || 'Independent Client'}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Industry:</span>
                <span className="font-semibold text-slate-800">{clientProfile?.industry || 'Technology'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Location:</span>
                <span className="font-semibold text-slate-800">{clientProfile?.location || 'Remote'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Jobs Posted:</span>
                <span className="font-semibold text-slate-800">{clientProfile?.jobsPostedCount || 1} jobs</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Total Spent:</span>
                <span className="font-semibold text-emerald-600">${clientProfile?.totalSpent?.toLocaleString() || 0}</span>
              </div>
            </div>

            <Link
              to={`/messages?userId=${client._id}`}
              className="mt-3 block w-full text-center py-2 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Contact Client Directly
            </Link>
          </div>
        </div>
      </div>

      {/* Proposal Modal */}
      {applyModalOpen && (
        <ProposalModal
          isOpen={applyModalOpen}
          onClose={() => setApplyModalOpen(false)}
          job={job}
          onSuccess={() => fetchJobData()}
        />
      )}
    </div>
  );
};

export default JobDetailPage;
