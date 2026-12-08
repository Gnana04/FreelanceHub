import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building, MapPin, Briefcase, MessageSquare, Globe } from 'lucide-react';
import StarRating from '../common/StarRating';
import { useAuth } from '../../context/AuthContext';

const ClientCard = ({ client, onConnectClick }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const user = client.user || {};
  const userId = user._id || client._id;
  const openJobs = client.openJobs || [];

  const handleConnect = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (onConnectClick) {
      onConnectClick(client);
    } else {
      navigate(`/messages?userId=${userId}`);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        {/* Header: Avatar, Client Name, Company */}
        <div className="flex items-start gap-4">
          <img
            src={
              user.avatar ||
              'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80'
            }
            alt={user.name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-100 group-hover:scale-105 transition-transform shrink-0"
          />

          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-slate-900 truncate">{user.name}</h3>
            <p className="text-xs font-semibold text-primary-600 flex items-center gap-1 mt-0.5 truncate">
              <Building className="w-3.5 h-3.5 shrink-0" />
              {client.companyName || 'Independent Client'}
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <StarRating rating={client.rating} totalReviews={client.totalReviews} size="sm" />
            </div>
          </div>
        </div>

        {/* Bio */}
        <p className="text-xs text-slate-600 mt-4 line-clamp-2 leading-relaxed">
          {client.bio ||
            user.bio ||
            'Hiring experienced developers and product engineers for upcoming projects.'}
        </p>

        {/* Meta Stats */}
        <div className="grid grid-cols-3 gap-2 py-3 mt-4 border-y border-slate-100 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Industry</span>
            <span className="font-bold text-slate-900 truncate block">
              {client.industry || 'Technology'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Jobs Posted</span>
            <span className="font-bold text-slate-900">{client.jobsPostedCount || 0}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Location</span>
            <span className="font-bold text-slate-900 truncate block">
              {client.location?.split(',')[0] || 'Remote'}
            </span>
          </div>
        </div>

        {/* Open Jobs Preview */}
        <div className="mt-4 space-y-1.5">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Open Opportunities ({openJobs.length})
          </span>
          {openJobs.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No open jobs listed right now</p>
          ) : (
            <div className="space-y-1">
              {openJobs.slice(0, 2).map((job) => (
                <Link
                  key={job._id}
                  to={`/jobs/${job._id}`}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-primary-50 text-xs transition"
                >
                  <span className="font-medium text-slate-700 hover:text-primary-700 truncate">
                    {job.title}
                  </span>
                  <span className="font-bold text-emerald-600 shrink-0">${job.budget}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-6 pt-2 flex items-center gap-2">
        {client.website && (
          <a
            href={client.website}
            target="_blank"
            rel="noreferrer"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Visit Company Website"
          >
            <Globe className="w-4 h-4" />
          </a>
        )}
        <Link
          to={`/messages?userId=${userId}`}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition text-center"
        >
          Open Chat
        </Link>
        <button
          onClick={handleConnect}
          className="flex items-center justify-center gap-1.5 flex-1 py-2 px-3 rounded-xl bg-primary-600 text-white text-xs font-semibold hover:bg-primary-700 shadow-sm transition"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Connect
        </button>
      </div>
    </div>
  );
};

export default ClientCard;
