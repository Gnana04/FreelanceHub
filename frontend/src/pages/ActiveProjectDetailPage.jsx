import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Briefcase,
  DollarSign,
  CheckCircle2,
  Clock,
  Github,
  ExternalLink,
  ShieldCheck,
  Send,
  Star,
  Layers,
  MessageSquare,
} from 'lucide-react';
import api from '../services/api';
import Spinner from '../components/common/Spinner';
import Modal from '../components/common/Modal';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const ActiveProjectDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useNotification();

  const [project, setProject] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Deliverables edit
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [deliverablesNotes, setDeliverablesNotes] = useState('');
  const [submittingDeliverables, setSubmittingDeliverables] = useState(false);

  // Review Modal State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const fetchProjectData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/contracts/${id}`);
      if (res.data.success) {
        setProject(res.data.project);
        setPayments(res.data.payments || []);
        setGithubUrl(res.data.project.githubUrl || '');
        setLiveUrl(res.data.project.liveUrl || '');
        setDeliverablesNotes(res.data.project.deliverablesNotes || '');
      }
    } catch (err) {
      console.error('Error fetching contract project:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectData();
  }, [id]);

  const isClient = user && project && (user._id === project.client?._id || user._id === project.client);
  const isFreelancer = user && project && (user._id === project.freelancer?._id || user._id === project.freelancer);

  // Update Milestone Status
  const handleMilestoneUpdate = async (milestoneId, newStatus) => {
    try {
      const res = await api.put(`/contracts/${id}/milestones/${milestoneId}`, { status: newStatus });
      if (res.data.success) {
        showToast(`Milestone marked as ${newStatus}`);
        fetchProjectData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update milestone', 'error');
    }
  };

  // Submit Deliverables
  const handleSubmitDeliverables = async (e) => {
    e.preventDefault();
    setSubmittingDeliverables(true);
    try {
      const res = await api.put(`/contracts/${id}/deliverables`, {
        deliverablesNotes,
        githubUrl,
        liveUrl,
      });
      if (res.data.success) {
        showToast('Deliverables submitted for client inspection!');
        fetchProjectData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit deliverables', 'error');
    } finally {
      setSubmittingDeliverables(false);
    }
  };

  // Release Escrow Payment
  const handleReleasePayment = async (paymentId) => {
    if (!window.confirm('Release milestone payment from escrow to the freelancer?')) return;
    try {
      const res = await api.post(`/payments/${paymentId}/release`);
      if (res.data.success) {
        showToast('Escrow payment released successfully!');
        fetchProjectData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to release payment', 'error');
    }
  };

  // Complete Project
  const handleCompleteProject = async () => {
    if (!window.confirm('Mark this project completed? This will conclude the contract.')) return;
    try {
      const res = await api.put(`/contracts/${id}/complete`);
      if (res.data.success) {
        showToast('Project completed! You can now submit a client review.');
        fetchProjectData();
        setReviewModalOpen(true);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to complete project', 'error');
    }
  };

  // Submit Review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewError('');
    setSubmittingReview(true);
    try {
      const revieweeId = isClient ? project.freelancer?._id : project.client?._id;
      const res = await api.post('/reviews', {
        revieweeId,
        projectId: project._id,
        rating: Number(rating),
        comment: comment.trim(),
        role: isClient ? 'client_to_freelancer' : 'freelancer_to_client',
      });

      if (res.data.success) {
        showToast('Review submitted successfully!');
        setReviewModalOpen(false);
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="py-32">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center">
        <h2 className="text-xl font-bold text-slate-800">Contract Workspace Not Found</h2>
        <Link to="/dashboard" className="mt-4 inline-block text-sm font-semibold text-primary-600 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  const otherUser = isClient ? project.freelancer : project.client;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Workspace Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-primary-600 uppercase tracking-wider">
                Active Project Contract
              </span>
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                  project.status === 'completed'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {project.status}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {project.title}
            </h1>
            <p className="text-xs text-slate-500">
              Contract value: <strong className="text-emerald-600 font-bold">${project.budget}</strong> • Started on{' '}
              {new Date(project.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={`/messages?userId=${otherUser?._id}`}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-xs"
            >
              <MessageSquare className="w-4 h-4 text-primary-600" />
              Chat with {isClient ? 'Freelancer' : 'Client'}
            </Link>

            {isClient && project.status !== 'completed' && (
              <button
                onClick={handleCompleteProject}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"
              >
                Complete Contract
              </button>
            )}

            {project.status === 'completed' && (
              <button
                onClick={() => setReviewModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm transition flex items-center gap-1.5"
              >
                <Star className="w-4 h-4 fill-white" />
                Leave Feedback Review
              </button>
            )}
          </div>
        </div>

        {/* Counterparty Mini Card */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={otherUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
              alt={otherUser?.name}
              className="w-10 h-10 rounded-2xl object-cover"
            />
            <div>
              <p className="text-xs font-bold text-slate-900">{otherUser?.name}</p>
              <p className="text-[11px] text-slate-400 capitalize">
                Contract {isClient ? 'Freelancer' : 'Client'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px]">Contract Value</span>
              <span className="font-bold text-slate-900">${project.budget}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Milestones</span>
              <span className="font-bold text-slate-900">
                {project.milestones?.filter((m) => m.status === 'approved').length} of{' '}
                {project.milestones?.length} Approved
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Milestones & Deliverables */}
        <div className="lg:col-span-2 space-y-8">
          {/* Milestones Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Project Milestones</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Each milestone unlocks upon successful delivery and client approval.
              </p>
            </div>

            <div className="space-y-4">
              {(project.milestones || []).map((m, idx) => (
                <div
                  key={m._id}
                  className={`p-5 rounded-2xl border transition-all ${
                    m.status === 'approved'
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : m.status === 'submitted'
                      ? 'bg-indigo-50/50 border-indigo-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400">
                          #{idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">{m.title}</h4>
                      </div>
                      <p className="text-xs text-slate-600">{m.description}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-black text-slate-900">${m.amount}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          m.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : m.status === 'submitted'
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {m.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  {/* Milestone status actions */}
                  <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-end gap-2 text-xs">
                    {isFreelancer && m.status !== 'approved' && (
                      <button
                        onClick={() => handleMilestoneUpdate(m._id, 'submitted')}
                        className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
                      >
                        Submit for Review
                      </button>
                    )}
                    {isClient && m.status === 'submitted' && (
                      <button
                        onClick={() => handleMilestoneUpdate(m._id, 'approved')}
                        className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition"
                      >
                        Approve Milestone
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Deliverables & Repository Handover */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Project Deliverables</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Repository access links, staging URLs, and developer notes.
              </p>
            </div>

            {isFreelancer ? (
              <form onSubmit={handleSubmitDeliverables} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      GitHub Repository URL
                    </label>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/organization/repo"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Live Demo / Staging URL
                    </label>
                    <input
                      type="url"
                      value={liveUrl}
                      onChange={(e) => setLiveUrl(e.target.value)}
                      placeholder="https://staging.myapp.com"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Deliverable Release Notes
                  </label>
                  <textarea
                    rows="3"
                    value={deliverablesNotes}
                    onChange={(e) => setDeliverablesNotes(e.target.value)}
                    placeholder="Describe completed work, environment variables setup, and QA instructions..."
                    className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 leading-relaxed"
                  ></textarea>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingDeliverables}
                    className="px-5 py-2 rounded-xl bg-primary-600 text-white font-bold text-xs hover:bg-primary-700 disabled:opacity-50 transition"
                  >
                    {submittingDeliverables ? 'Updating...' : 'Save & Submit Deliverables'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
                    >
                      <Github className="w-4 h-4" /> View Source Code
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">GitHub repo not linked yet</span>
                  )}

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-50 text-primary-700 border border-primary-200 text-xs font-semibold hover:bg-primary-100 transition"
                    >
                      <ExternalLink className="w-4 h-4" /> Open Staging Preview
                    </a>
                  )}
                </div>

                {project.deliverablesNotes && (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs text-slate-700 leading-relaxed">
                    <p className="font-semibold text-slate-900 mb-1">Developer Notes:</p>
                    {project.deliverablesNotes}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Escrow Payments & Security */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-primary-600">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-sm font-bold text-slate-900">Escrow Payment Security</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Funds are held securely by FreelanceHub. The client releases payments as milestones are delivered.
            </p>

            <div className="space-y-3 pt-2">
              {payments.map((p) => (
                <div key={p._id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">${p.amount}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        p.status === 'released' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {p.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">{p.milestoneTitle}</p>

                  {isClient && p.status === 'held_in_escrow' && (
                    <button
                      onClick={() => handleReleasePayment(p._id)}
                      className="w-full mt-2 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition"
                    >
                      Release Escrow (${p.netAmount})
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      <Modal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title="Leave Contract Review & Rating"
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <p className="text-xs text-slate-500">
            Share feedback about your collaboration with {otherUser?.name}.
          </p>

          {reviewError && <Alert type="danger" message={reviewError} onClose={() => setReviewError('')} />}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Rating (1 to 5 Stars) *
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  className="p-1 focus:outline-none"
                >
                  <Star
                    className={`w-7 h-7 ${
                      s <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                    }`}
                  />
                </button>
              ))}
              <span className="text-sm font-bold text-slate-800 ml-2">{rating}.0 / 5.0</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Feedback Comment *
            </label>
            <textarea
              rows="4"
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Exceptional engineer, delivered on time with high code quality and clear documentation..."
              className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 leading-relaxed"
            ></textarea>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setReviewModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReview}
              className="px-5 py-2 rounded-xl bg-primary-600 text-white font-bold text-xs hover:bg-primary-700 disabled:opacity-50 transition"
            >
              {submittingReview ? 'Submitting...' : 'Post Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ActiveProjectDetailPage;
