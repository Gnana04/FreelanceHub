import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, RotateCcw, Users } from 'lucide-react';
import api from '../services/api';
import FreelancerCard from '../components/freelancer/FreelancerCard';
import Spinner from '../components/common/Spinner';
import Pagination from '../components/common/Pagination';

const DiscoverFreelancersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [freelancers, setFreelancers] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedSkill, setSelectedSkill] = useState(searchParams.get('skill') || '');
  const [minRate, setMinRate] = useState(searchParams.get('minRate') || '');
  const [maxRate, setMaxRate] = useState(searchParams.get('maxRate') || '');
  const [availability, setAvailability] = useState(searchParams.get('availability') || 'All');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1', 10));

  const popularSkills = [
    'React',
    'Node.js',
    'MongoDB',
    'Express.js',
    'Tailwind CSS',
    'TypeScript',
    'React Native',
    'UI/UX Design',
    'Docker',
    'AWS',
  ];

  const fetchFreelancers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedSkill) params.append('skill', selectedSkill);
      if (minRate) params.append('minRate', minRate);
      if (maxRate) params.append('maxRate', maxRate);
      if (availability && availability !== 'All') params.append('availability', availability);
      if (minRating) params.append('minRating', minRating);
      if (sort) params.append('sort', sort);
      params.append('page', page);
      params.append('limit', 8);

      const res = await api.get(`/freelancers?${params.toString()}`);
      if (res.data.success) {
        setFreelancers(res.data.freelancers);
        setTotal(res.data.total);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      console.error('Error fetching freelancers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFreelancers();
  }, [page, sort, availability, minRating]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchFreelancers();
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedSkill('');
    setMinRate('');
    setMaxRate('');
    setAvailability('All');
    setMinRating('');
    setSort('rating');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Banner */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 uppercase tracking-wider mb-2">
          <Users className="w-4 h-4" /> Global Talent Network
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Discover Verified Freelancers
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Hire certified full-stack MERN engineers, frontend developers, and backend specialists directly from MongoDB.
        </p>
      </div>

      {/* Main Grid: Filters Sidebar + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-1 space-y-6 bg-white p-6 rounded-2xl border border-slate-200 h-fit shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-primary-600" /> Filter Talent
            </span>
            <button
              onClick={handleResetFilters}
              className="text-xs text-primary-600 hover:text-primary-800 flex items-center gap-1 font-semibold"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Search Keywords */}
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
                placeholder="Name, role, or bio..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Core Skills Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Popular Skills
            </label>
            <div className="flex flex-wrap gap-1.5">
              {popularSkills.map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => {
                    setSelectedSkill(selectedSkill === sk ? '' : sk);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                    selectedSkill === sk
                      ? 'bg-primary-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sk}
                </button>
              ))}
            </div>
          </div>

          {/* Hourly Rate Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Hourly Rate ($/hr)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minRate}
                onChange={(e) => setMinRate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <span className="text-slate-400 text-xs">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxRate}
                onChange={(e) => setMaxRate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Availability */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Availability
            </label>
            <select
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value);
                setPage(1);
              }}
              className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="All">All Availabilities</option>
              <option value="Available">Available Now</option>
              <option value="Partially Available">Partially Available</option>
              <option value="Busy">Busy</option>
            </select>
          </div>

          {/* Min Rating */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Minimum Rating
            </label>
            <select
              value={minRating}
              onChange={(e) => {
                setMinRating(e.target.value);
                setPage(1);
              }}
              className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Any Rating</option>
              <option value="4.8">4.8 & Above</option>
              <option value="4.5">4.5 & Above</option>
              <option value="4.0">4.0 & Above</option>
            </select>
          </div>

          {/* Apply Filter Button */}
          <button
            onClick={() => {
              setPage(1);
              fetchFreelancers();
            }}
            className="w-full py-2.5 rounded-xl bg-primary-600 text-white font-bold text-xs hover:bg-primary-700 transition shadow-sm"
          >
            Apply Filters
          </button>
        </aside>

        {/* Results Area */}
        <main className="lg:col-span-3 space-y-6">
          {/* Top Control Bar: Total found & Sort dropdown */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-sm font-semibold text-slate-700">
              Showing <strong className="text-slate-900">{freelancers.length}</strong> of{' '}
              <strong className="text-slate-900">{total}</strong> freelancers
            </span>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Sort By:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="py-1.5 px-3 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="rating">Highest Rated</option>
                <option value="rate-low">Hourly Rate: Low to High</option>
                <option value="rate-high">Hourly Rate: High to Low</option>
                <option value="experience">Most Experienced</option>
                <option value="newest">Newest Profiles</option>
              </select>
            </div>
          </div>

          {/* Freelancers Grid */}
          {loading ? (
            <div className="py-20">
              <Spinner size="lg" />
            </div>
          ) : freelancers.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 p-8">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No freelancers found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Try loosening your filters, adjusting the hourly rate range, or searching for other keywords.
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
              {freelancers.map((freelancer) => (
                <FreelancerCard key={freelancer._id} freelancer={freelancer} />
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
    </div>
  );
};

export default DiscoverFreelancersPage;
