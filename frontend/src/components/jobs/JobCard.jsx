import React from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, Clock, Users, Building, ChevronRight } from 'lucide-react';
import Badge from '../common/Badge';

const JobCard = ({ job, onApplyClick }) => {
  const client = job.client || {};
  const clientProfile = job.clientProfile || {};

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        {/* Top Badges & Meta */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge variant="primary" size="sm">
            {job.category || 'Development'}
          </Badge>
          <span className="text-xs text-slate-400">
            {new Date(job.createdAt).toLocaleDateString()}
          </span>
        </div>

        {/* Title */}
        <Link to={`/jobs/${job._id}`} className="block">
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary-600 transition line-clamp-2">
            {job.title}
          </h3>
        </Link>

        {/* Client & Budget Information */}
        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-1 font-bold text-emerald-600 text-sm">
            <DollarSign className="w-4 h-4 shrink-0" />
            <span>${job.budget}</span>
            <span className="text-[11px] font-normal text-slate-500">
              ({job.budgetType === 'hourly' ? '/hr' : 'Fixed Price'})
            </span>
          </div>

          <div className="flex items-center gap-1 text-slate-500">
            <Clock className="w-3.5 h-3.5" />
            <span>{job.duration || '1-3 months'}</span>
          </div>

          <div className="flex items-center gap-1 text-slate-500">
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
              {job.experienceLevel || 'Intermediate'}
            </span>
          </div>
        </div>

        {/* Description Excerpt */}
        <p className="text-xs text-slate-600 mt-4 line-clamp-3 leading-relaxed">
          {job.description}
        </p>

        {/* Skills Tags */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(job.skillsRequired || []).slice(0, 5).map((skill, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
            >
              {skill}
            </span>
          ))}
          {(job.skillsRequired || []).length > 5 && (
            <span className="px-2 py-0.5 rounded-md bg-slate-50 text-slate-500 text-[11px]">
              +{job.skillsRequired.length - 5}
            </span>
          )}
        </div>
      </div>

      {/* Footer: Client Info & Action */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={client.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
            alt={client.name}
            className="w-7 h-7 rounded-full object-cover shrink-0"
          />
          <div className="truncate">
            <span className="text-xs font-semibold text-slate-900 block truncate">
              {clientProfile.companyName || client.name || 'Client'}
            </span>
            <span className="text-[10px] text-slate-400">
              {job.proposalsCount || 0} proposals
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onApplyClick && job.status === 'open' && (
            <button
              onClick={() => onApplyClick(job)}
              className="px-3 py-1.5 rounded-lg bg-primary-600 text-white text-xs font-semibold hover:bg-primary-700 transition"
            >
              Apply Now
            </button>
          )}
          <Link
            to={`/jobs/${job._id}`}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="View Details"
          >
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
