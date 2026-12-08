import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Github, Twitter, Linkedin, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-white font-bold">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                Freelance<span className="text-primary-400">Hub</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed">
              The premier MERN full-stack freelance marketplace connecting top developers with high-growth companies.
            </p>
          </div>

          {/* For Clients */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">For Clients</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/freelancers" className="hover:text-white transition">
                  Discover Freelancers
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-white transition">
                  Projects Being Built
                </Link>
              </li>
              <li>
                <Link to="/post-job" className="hover:text-white transition">
                  Post a Job
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition">
                  Manage Hires & Escrow
                </Link>
              </li>
            </ul>
          </div>

          {/* For Freelancers */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">For Freelancers</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/jobs" className="hover:text-white transition">
                  Browse Open Jobs
                </Link>
              </li>
              <li>
                <Link to="/my-showcase/new" className="hover:text-white transition">
                  Showcase Your Project
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition">
                  Track Proposals
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition">
                  Update Portfolio Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Technologies & Tech Stack */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Platform Stack</h4>
            <div className="flex flex-wrap gap-2">
              {['MongoDB', 'Express.js', 'React.js', 'Node.js', 'Tailwind CSS', 'Vite', 'REST API', 'JWT'].map(
                (tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 text-xs rounded-md bg-slate-800 text-slate-300 border border-slate-700 font-mono"
                  >
                    {tech}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} FreelanceHub. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> on modern MERN Stack.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
