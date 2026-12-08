import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Briefcase, Clock, MessageSquare, ExternalLink } from 'lucide-react';
import StarRating from '../common/StarRating';
import Badge from '../common/Badge';
import { useAuth } from '../../context/AuthContext';

const FreelancerCard = ({ freelancer, onContactClick }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const user = freelancer.user || {};
  const profileId = freelancer._id;
  const userId = user._id || profileId;

  const handleContact = (e) => {
    e.preventDefault();
    if (onContactClick) {
      onContactClick(freelancer);
    } else if (isAuthenticated) {
      navigate(`/messages?userId=${userId}`);
    } else {
      navigate('/login');
    }
  };

  const availabilityColors = {
    Available: 'success',
    'Partially Available': 'warning',
    Busy: 'danger',
    'Not Available': 'default',
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        {/* Header: Avatar, Name, Title, Availability */}
        <div className="flex items-start gap-4">
          <Link to={`/freelancers/${profileId}`} className="relative shrink-0">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
              alt={user.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-100 group-hover:scale-105 transition-transform"
            />
            <span
              className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                freelancer.availability === 'Available'
                  ? 'bg-emerald-500'
                  : freelancer.availability === 'Partially Available'
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
              title={freelancer.availability}
            />
          </Link>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <Link
                to={`/freelancers/${profileId}`}
                className="text-base font-bold text-slate-900 hover:text-primary-600 transition truncate"
              >
                {user.name}
              </Link>
            </div>
            <p className="text-xs font-medium text-slate-600 line-clamp-1 mt-0.5">
              {freelancer.title || 'Full-Stack Developer'}
            </p>

            <div className="mt-1 flex items-center gap-2">
              <StarRating rating={freelancer.rating} totalReviews={freelancer.totalReviews} size="sm" />
            </div>
          </div>
        </div>

        {/* Bio snippet */}
        <p className="text-xs text-slate-600 mt-4 line-clamp-2 leading-relaxed">
          {freelancer.bio || user.bio || 'Experienced software developer ready to tackle challenging modern applications.'}
        </p>

        {/* Meta Stats: Rate, Experience, Location */}
        <div className="grid grid-cols-3 gap-2 py-3 mt-4 border-y border-slate-100 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Hourly Rate</span>
            <span className="font-bold text-slate-900">${freelancer.hourlyRate}/hr</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Experience</span>
            <span className="font-bold text-slate-900">{freelancer.experienceYears}+ yrs</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Location</span>
            <span className="font-bold text-slate-900 truncate block">
              {freelancer.location?.split(',')[0] || 'Remote'}
            </span>
          </div>
        </div>

        {/* Skills Chips */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(freelancer.skills || []).slice(0, 4).map((skill, index) => (
            <span
              key={index}
              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
            >
              {skill}
            </span>
          ))}
          {(freelancer.skills || []).length > 4 && (
            <span className="px-2 py-0.5 rounded-md bg-slate-50 text-slate-500 text-[11px]">
              +{freelancer.skills.length - 4}
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 pt-2 flex items-center gap-2">
        <Link
          to={`/freelancers/${profileId}`}
          className="flex-1 text-center py-2 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          View Profile
        </Link>
        <button
          onClick={handleContact}
          className="flex items-center justify-center gap-1.5 flex-1 py-2 px-3 rounded-xl bg-primary-600 text-white text-xs font-semibold hover:bg-primary-700 shadow-sm transition"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Contact
        </button>
      </div>
    </div>
  );
};

export default FreelancerCard;
