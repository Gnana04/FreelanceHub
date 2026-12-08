import React from 'react';
import { Link } from 'react-router-dom';
import { Github, ExternalLink, CheckCircle2, Clock, Code2 } from 'lucide-react';
import Badge from '../common/Badge';

const PortfolioCard = ({ project, showActions = false, onEdit, onDelete }) => {
  const screenshot =
    project.screenshots && project.screenshots.length > 0
      ? project.screenshots[0]
      : 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80';

  const isCompleted = project.status === 'completed';
  const freelancer = project.freelancer || {};

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        {/* Screenshot Image Container */}
        <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
          <img
            src={screenshot}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md shadow-sm ${
                isCompleted
                  ? 'bg-emerald-600/90 text-white'
                  : 'bg-amber-500/90 text-white'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5" /> In Progress ({project.progressPercentage || 50}%)
                </>
              )}
            </span>
          </div>

          {project.category && (
            <div className="absolute bottom-3 left-3">
              <span className="px-2.5 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-medium">
                {project.category}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-primary-600 transition line-clamp-1">
            {project.title}
          </h3>

          <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
            {project.description}
          </p>

          {/* Progress bar if in progress */}
          {!isCompleted && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                <span>Build Progress</span>
                <span className="font-semibold text-slate-700">{project.progressPercentage || 50}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-indigo-600 rounded-full transition-all"
                  style={{ width: `${project.progressPercentage || 50}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Tech Stack Chips */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {(project.technologies || []).slice(0, 4).map((tech, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]"
              >
                {tech}
              </span>
            ))}
            {(project.technologies || []).length > 4 && (
              <span className="px-2 py-0.5 rounded bg-slate-50 text-slate-500 text-[11px]">
                +{project.technologies.length - 4}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer: Developer Profile + Code/Demo Links */}
      <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
        {/* Developer Profile Link */}
        <Link
          to={freelancer._id ? `/freelancers/${freelancer._id}` : '#'}
          className="flex items-center gap-2 hover:opacity-80 transition min-w-0"
        >
          <img
            src={freelancer.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
            alt={freelancer.name}
            className="w-6 h-6 rounded-full object-cover border border-slate-200 shrink-0"
          />
          <span className="text-xs font-semibold text-slate-800 truncate">
            {freelancer.name || 'Developer'}
          </span>
        </Link>

        {/* Links or Actions */}
        {showActions ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit && onEdit(project)}
              className="text-xs font-semibold text-primary-600 hover:text-primary-700"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete && onDelete(project._id)}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700"
            >
              Delete
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 shrink-0">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                title="View Source Code"
              >
                <Github className="w-4 h-4" />
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-lg text-primary-600 hover:bg-primary-50 transition"
                title="View Live Demo"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PortfolioCard;
