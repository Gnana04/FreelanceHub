import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Clock,
  DollarSign,
  Briefcase,
  Star,
  Github,
  Linkedin,
  Globe,
  MessageSquare,
  Award,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import api from '../services/api';
import Spinner from '../components/common/Spinner';
import StarRating from '../components/common/StarRating';
import PortfolioCard from '../components/freelancer/PortfolioCard';
import Modal from '../components/common/Modal';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const FreelancerDetailPage = () => {
  const { id } = useParams();
  const { user: currentUser, isAuthenticated } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [freelancer, setFreelancer] = useState(null);
  const [portfolioProjects, setPortfolioProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Message Modal State
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [messageError, setMessageError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/freelancers/${id}`);
        if (res.data.success) {
          setFreelancer(res.data.freelancer);
          setPortfolioProjects(res.data.portfolioProjects || []);
          setReviews(res.data.reviews || []);
        }
      } catch (err) {
        console.error('Error fetching freelancer profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!messageText.trim()) return;

    setSendingMessage(true);
    setMessageError('');
    try {
      const recipientId = freelancer.user?._id || freelancer.user;
      const res = await api.post('/messages', {
        recipientId,
        content: messageText.trim(),
      });

      if (res.data.success) {
        showToast('Message sent successfully!');
        setMessageText('');
        setContactModalOpen(false);
        navigate(`/messages?userId=${recipientId}`);
      }
    } catch (err) {
      setMessageError(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  if (loading) {
    return (
      <div className="py-32">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!freelancer) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center">
        <h2 className="text-xl font-bold text-slate-800">Freelancer Profile Not Found</h2>
        <Link to="/freelancers" className="mt-4 inline-block text-sm font-semibold text-primary-600 hover:underline">
          ← Back to Freelancers Directory
        </Link>
      </div>
    );
  }

  const user = freelancer.user || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Top Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-6">
            <div className="relative">
              <img
                src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                alt={user.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-slate-50 shadow-md"
              />
              <span
                className={`absolute bottom-0 right-0 w-5 h-5 rounded-full border-2 border-white ${
                  freelancer.availability === 'Available' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                title={freelancer.availability}
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {user.name}
                </h1>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {freelancer.availability || 'Available'}
                </span>
              </div>

              <p className="text-base font-semibold text-primary-600 mt-1">
                {freelancer.title || 'Full-Stack Developer'}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>{freelancer.location || 'Remote'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4 text-slate-400" />
                  <span>{freelancer.experienceYears}+ years experience</span>
                </div>
                <StarRating rating={freelancer.rating} totalReviews={freelancer.totalReviews} size="sm" />
              </div>

              {/* Social Links */}
              <div className="mt-4 flex items-center gap-3 text-slate-500">
                {freelancer.github && (
                  <a
                    href={freelancer.github}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
                {freelancer.linkedin && (
                  <a
                    href={freelancer.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 hover:text-blue-600 transition"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {freelancer.website && (
                  <a
                    href={freelancer.website}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 hover:text-primary-600 transition"
                  >
                    <Globe className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Rate & Action Buttons */}
          <div className="flex flex-col sm:flex-row md:flex-col items-stretch gap-3 w-full md:w-auto shrink-0 md:text-right">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center md:text-right">
              <span className="text-xs text-slate-400 block font-medium">Hourly Target Rate</span>
              <span className="text-2xl font-black text-slate-900">${freelancer.hourlyRate}</span>
              <span className="text-xs text-slate-500"> / hour</span>
            </div>

            <button
              onClick={() => setContactModalOpen(true)}
              className="py-3 px-6 rounded-xl bg-primary-600 text-white font-bold text-sm hover:bg-primary-700 shadow-md shadow-primary-500/20 flex items-center justify-center gap-2 transition"
            >
              <MessageSquare className="w-4 h-4" /> Contact Developer
            </button>
          </div>
        </div>

        {/* Quick Metrics Bar */}
        <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div>
            <span className="text-xs text-slate-400 block">Rating Score</span>
            <span className="text-lg font-bold text-slate-900">{freelancer.rating?.toFixed(1) || '5.0'} / 5.0</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Total Reviews</span>
            <span className="text-lg font-bold text-slate-900">{freelancer.totalReviews || 0} reviews</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Completed Projects</span>
            <span className="text-lg font-bold text-slate-900">{freelancer.completedProjectsCount || 0}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Total Platform Earned</span>
            <span className="text-lg font-bold text-emerald-600">${freelancer.totalEarnings?.toLocaleString() || 0}</span>
          </div>
        </div>
      </div>

      {/* Profile Body: Bio & Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Bio */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 mb-4">About the Developer</h2>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {freelancer.bio || user.bio || 'Passionate developer dedicated to architecting reliable software solutions.'}
            </p>
          </div>

          {/* Portfolio Showcase ("Projects Being Built") */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Project Showcase & Demos</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Production applications and active builds created by {user.name}
                </p>
              </div>
            </div>

            {portfolioProjects.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No portfolio projects uploaded yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {portfolioProjects.map((proj) => (
                  <PortfolioCard key={proj._id} project={{ ...proj, freelancer: user }} />
                ))}
              </div>
            )}
          </div>

          {/* Client Reviews */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Client Reviews & Endorsements</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verified feedback from completed contracts
                </p>
              </div>
              <StarRating rating={freelancer.rating} totalReviews={reviews.length} size="md" />
            </div>

            {reviews.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No client reviews yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {reviews.map((rev) => (
                  <div key={rev._id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={rev.reviewer?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80'}
                          alt={rev.reviewer?.name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900">{rev.reviewer?.name || 'Verified Client'}</p>
                          <span className="text-[10px] text-slate-400">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <StarRating rating={rev.rating} showScore={false} size="sm" />
                    </div>
                    <p className="text-xs text-slate-600 mt-2.5 leading-relaxed italic">
                      "{rev.comment}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Skills, Experience, Category */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Core Competencies & Stack</h3>
            <div className="flex flex-wrap gap-2">
              {(freelancer.skills || []).map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-medium border border-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 mb-2">Specialized Categories</h3>
            <div className="flex flex-wrap gap-2">
              {(freelancer.categories || ['Full Stack Development']).map((cat, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      <Modal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        title={`Message ${user.name}`}
      >
        <form onSubmit={handleSendMessage} className="space-y-4">
          <p className="text-xs text-slate-500">
            Send a direct message to discuss your project requirements, timeline, and rates.
          </p>

          {messageError && <Alert type="danger" message={messageError} onClose={() => setMessageError('')} />}

          <div>
            <textarea
              rows="4"
              required
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Hi there, I saw your profile and would love to collaborate on a full-stack project..."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 leading-relaxed"
            ></textarea>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setContactModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sendingMessage}
              className="px-5 py-2 rounded-xl bg-primary-600 text-white text-xs font-semibold hover:bg-primary-700 disabled:opacity-50 transition"
            >
              {sendingMessage ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FreelancerDetailPage;
