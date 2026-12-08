import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Code,
  ShieldCheck,
  Zap,
  Users,
  Briefcase,
  Star,
  ArrowRight,
  Sparkles,
  Layers,
} from 'lucide-react';
import api from '../services/api';
import FreelancerCard from '../components/freelancer/FreelancerCard';
import PortfolioCard from '../components/freelancer/PortfolioCard';
import Spinner from '../components/common/Spinner';

const HomePage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredFreelancers, setFeaturedFreelancers] = useState([]);
  const [showcaseProjects, setShowcaseProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [freelancerRes, projectRes] = await Promise.all([
          api.get('/freelancers?limit=4&sort=rating'),
          api.get('/projects?limit=3'),
        ]);

        if (freelancerRes.data.success) {
          setFeaturedFreelancers(freelancerRes.data.freelancers || []);
        }
        if (projectRes.data.success) {
          setShowcaseProjects(projectRes.data.projects || []);
        }
      } catch (err) {
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/freelancers?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/freelancers');
    }
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-100/80 text-primary-700 text-xs font-bold mb-6 tracking-wide uppercase border border-primary-200">
            <Sparkles className="w-3.5 h-3.5" /> Full-Stack MERN Freelance Ecosystem
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] max-w-4xl mx-auto">
            Hire Top Developers. <br />
            <span className="bg-gradient-to-r from-primary-600 via-indigo-600 to-primary-700 bg-clip-text text-transparent">
              Watch Projects Being Built Live.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            The modern talent platform where clients discover elite MERN stack engineers, inspect real codebases and live demos, and collaborate with secure milestone escrow payments.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-8 max-w-2xl mx-auto flex flex-col sm:flex-row gap-2 p-2 bg-white rounded-2xl shadow-xl border border-slate-200"
          >
            <div className="flex-1 flex items-center px-3 gap-2">
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by skill (React, Node, MongoDB) or developer role..."
                className="w-full py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="py-3 px-6 rounded-xl bg-primary-600 text-white font-semibold text-sm hover:bg-primary-700 transition shadow-sm"
            >
              Search Freelancers
            </button>
          </form>

          {/* Quick Categories Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Popular:</span>
            {['React.js', 'Node.js', 'MongoDB', 'Full Stack MERN', 'Tailwind CSS', 'Next.js'].map(
              (tag) => (
                <button
                  key={tag}
                  onClick={() => navigate(`/freelancers?skill=${encodeURIComponent(tag)}`)}
                  className="px-3 py-1 rounded-full bg-white border border-slate-200 hover:border-primary-400 hover:text-primary-600 transition"
                >
                  {tag}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center mb-5">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Vetted Freelancer Profiles</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Explore dynamic freelancer directories with hourly rates, verified ratings, skill tags, and real client reviews stored directly in MongoDB.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Projects Being Built</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Transparent project showcases where developers exhibit real in-progress workflows, GitHub repositories, and live interactive web demos.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Milestone Escrow Protection</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Funds are securely held in platform escrow and only released upon deliverable inspection and milestone client approval.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Freelancers Directory Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 uppercase tracking-wider mb-2">
              <Star className="w-4 h-4 fill-primary-600" /> Talent Directory
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Discover Top-Rated Freelancers
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Connect with experienced engineers and designers ready to deliver your next MVP.
            </p>
          </div>
          <Link
            to="/freelancers"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-600 hover:text-primary-700 transition"
          >
            Browse all freelancers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <Spinner size="lg" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredFreelancers.map((freelancer) => (
              <FreelancerCard key={freelancer._id} freelancer={freelancer} />
            ))}
          </div>
        )}
      </section>

      {/* "Projects Being Built" Showcase Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">
              <Code className="w-4 h-4" /> Project Showcase
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Projects Being Built
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Explore active and completed builds with live previews and open-source code repositories.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-600 hover:text-primary-700 transition"
          >
            Explore all projects <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <Spinner size="lg" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {showcaseProjects.map((project) => (
              <PortfolioCard key={project._id} project={project} />
            ))}
          </div>
        )}
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-primary-600 via-indigo-600 to-primary-700 p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
              Ready to build your next breakthrough product?
            </h3>
            <p className="text-sm sm:text-base text-primary-100 leading-relaxed">
              Join thousands of clients and engineers collaborating on modern web, cloud, and mobile architectures.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              to="/register"
              className="px-6 py-3 rounded-xl bg-white text-primary-700 font-bold text-sm hover:bg-slate-50 transition shadow-md text-center"
            >
              Get Started Free
            </Link>
            <Link
              to="/jobs"
              className="px-6 py-3 rounded-xl bg-primary-700/60 border border-primary-400 text-white font-semibold text-sm hover:bg-primary-700 transition text-center"
            >
              Browse Jobs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
