import React, { useState } from 'react';
import Modal from '../common/Modal';
import api from '../../services/api';
import Alert from '../common/Alert';
import { useNotification } from '../../context/NotificationContext';

const ProposalModal = ({ isOpen, onClose, job, onSuccess }) => {
  const { showToast } = useNotification();
  const [coverLetter, setCoverLetter] = useState('');
  const [bidAmount, setBidAmount] = useState(job?.budget || '');
  const [estimatedDays, setEstimatedDays] = useState('14');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!job) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!coverLetter || coverLetter.trim().length < 30) {
      setError('Please provide a detailed cover letter (at least 30 characters).');
      return;
    }

    if (!bidAmount || Number(bidAmount) <= 0) {
      setError('Please enter a valid bid amount.');
      return;
    }

    if (!estimatedDays || Number(estimatedDays) <= 0) {
      setError('Please specify estimated days to complete.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/proposals', {
        jobId: job._id,
        coverLetter: coverLetter.trim(),
        bidAmount: Number(bidAmount),
        estimatedDays: Number(estimatedDays),
      });

      if (res.data.success) {
        showToast('Proposal submitted successfully!');
        setCoverLetter('');
        if (onSuccess) onSuccess(res.data.proposal);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit proposal. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Submit a Proposal" maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Job Summary Banner */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500 uppercase font-semibold">Applying For</p>
          <h4 className="text-sm font-bold text-slate-900 mt-0.5">{job.title}</h4>
          <div className="mt-2 flex items-center gap-4 text-xs text-slate-600">
            <span>
              Target Budget:{' '}
              <strong className="text-emerald-600">${job.budget}</strong>
            </span>
            <span>
              Duration: <strong>{job.duration}</strong>
            </span>
          </div>
        </div>

        {error && <Alert type="danger" message={error} onClose={() => setError('')} />}

        {/* Bid Amount & Estimated Days */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Your Bid Amount ($) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-400 font-bold">$</span>
              <input
                type="number"
                min="5"
                step="1"
                required
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                placeholder="e.g. 1500"
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Platform fee of 5% applies upon payout.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Estimated Delivery (Days) *
            </label>
            <input
              type="number"
              min="1"
              required
              value={estimatedDays}
              onChange={(e) => setEstimatedDays(e.target.value)}
              placeholder="e.g. 14"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Cover Letter */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Cover Letter / Pitch *
          </label>
          <textarea
            rows="5"
            required
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Explain why you are the best fit for this project. Mention relevant tech stack, prior projects, and your delivery roadmap..."
            className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 leading-relaxed"
          ></textarea>
          <p className="text-[11px] text-slate-400 mt-1">Minimum 30 characters required.</p>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition"
          >
            {submitting ? 'Submitting...' : 'Submit Proposal'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProposalModal;
