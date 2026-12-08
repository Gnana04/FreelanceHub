import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  Search,
  Filter,
  DollarSign,
  PlusCircle,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import api from '../services/api';
import JobCard from '../components/jobs/JobCard';
import ProposalModal from '../components/jobs/ProposalModal';
import Spinner from '../components/common/Spinner';
import Pagination from '../components/common/Pagination';
import { useAuth } from '../context/AuthContext';

const BrowseJobsPage = () => {
  const { user, isClient, isFreelancer, isAdmin } = useAuth();
  const [searchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('All');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('All');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  // Proposal Modal State
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  const categories = [
    'All',
    'Full Stack Development',
    'Frontend Development',
    'API & Backend',
    'Mobile Apps',
    'UI/UX Design',
    'DevOps & Cloud',
  ];

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category !== 'All') params.append('category', category);
      if (minBudget) params.append('minBudget', minBudget);
      if (maxBudget) params.append('maxBudget', maxBudget);
      if (experienceLevel !== 'All') params.append('experienceLevel', experienceLevel);
      if (sort) params.append('sort', sort);
      params.append('page', page);
      params.append('limit', 8);

      const res = await api.get(`/jobs?${params.toString()}`);
      if (res.data.success) {
        setJobs(res.data.jobs);
        setTotal(res.data.total);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [category, experienceLevel, sort, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setMinBudget('');
    setMaxBudget('');
    setExperienceLevel('All');
    setSort('newest');
    setPage(1);
  };

  const handleApplyClick = (job) => {
    setSelectedJob(job);
    setApplyModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 uppercase tracking-wider mb-2">
            <Briefcase className="w-4 h-4" /> Opportunities
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Browse Freelance Projects & Contracts
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Explore curated high-impact engineering contracts from funded startups and tech enterprises.
          </p>
        </div>

        {(isClient || isAdmin) && (
          <Link
            to="/post-job"
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-primary-600 text-white font-bold text-sm hover:bg-primary-700 shadow-md shadow-primary-500/20 transition shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            Post a New Job
          </Link>
        )}
      </div>

      {/* Grid: Filters Sidebar + Jobs */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-1 space-y-6 bg-white p-6 rounded-2xl border border-slate-200 h-fit shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-primary-600" /> Filter Jobs
            </span>
            <button
              onClick={handleResetFilters}
              className="text-xs text-primary-600 hover:text-primary-800 flex items-center gap-1 font-semibold"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Search */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Search Keywords
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Title, skill, or requirement..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Job Category
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Budget Range */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Budget Range ($)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minBudget}
                onChange={(e) => setMinBudget(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <span className="text-slate-400 text-xs">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Experience Level */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => {
                setExperienceLevel(e.target.value);
                setPage(1);
              }}
              className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="All">All Experience Levels</option>
              <option value="Entry Level">Entry Level</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          <button
            onClick={() => {
              setPage(1);
              fetchJobs();
            }}
            className="w-full py-2.5 rounded-xl bg-primary-600 text-white font-bold text-xs hover:bg-primary-700 transition shadow-sm"
          >
            Apply Filters
          </button>
        </aside>

        {/* Jobs List */}
        <main className="lg:col-span-3 space-y-6">
          {/* Top Control Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-sm font-semibold text-slate-700">
              Showing <strong className="text-slate-900">{jobs.length}</strong> of{' '}
              <strong className="text-slate-900">{total}</strong> open jobs
            </span>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Sort By:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="py-1.5 px-3 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="newest">Newest Postings</option>
                <option value="budget-high">Budget: High to Low</option>
                <option value="budget-low">Budget: Low to High</option>
                <option value="proposals">Most Proposals</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-24">
              <Spinner size="lg" />
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-3xl border border-slate-200 p-8">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No open jobs found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Check back soon or try clearing your search filters to find exciting contracts.
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-4 px-4 py-2 rounded-xl bg-primary-50 text-primary-600 text-xs font-bold hover:bg-primary-100 transition"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} onApplyClick={handleApplyClick} />
              ))}
            </div>
          )}

          {/* Pagination */}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(newPage) => setPage(newPage)}
          />
        </main>
      </div>

      {/* Proposal Modal */}
      {selectedJob && (
        <ProposalModal
          isOpen={applyModalOpen}
          onClose={() => setApplyModalOpen(false)}
          job={selectedJob}
          onSuccess={() => fetchJobs()}
        />
      )}
    </div>
  );
};

export default BrowseJobsPage;
