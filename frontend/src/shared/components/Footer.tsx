import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowUp, Mail, ExternalLink, Heart, Zap, Rocket, Globe, Users, Award, TrendingUp } from 'lucide-react';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    const handleMouseMove = () => {
      // Mouse tracking for potential future animations
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSubscribe = () => {
    if (email) {
      setIsSubscribed(true);
      setTimeout(() => setIsSubscribed(false), 3000);
      setEmail('');
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const linkSections = {
    platform: {
      icon: Rocket,
      links: [
        { name: 'Features', path: '/features' },
        { name: 'Pricing', path: '/pricing' },
        { name: 'Resources', path: '/learning-resources' },
        { name: 'Sitemap', path: '/sitemap' }
      ]
    },
    ecosystem: {
      icon: Globe,
      links: [
        { name: 'Learning Resources', path: '/learning-resources' },
        { name: 'AI Interview Prep', path: '/ai-interview-prep' },
        { name: 'Company Prep', path: '/company-prep' },
        { name: 'Profile Dashboard', path: '/profile' }
      ]
    },
    support: {
      icon: Users,
      links: [
        { name: 'Support', path: '/support' }
      ]
    },
    company: {
      icon: Award,
      links: [
        { name: 'About', path: '/about' },
        { name: 'Company', path: '/company' },
        { name: 'Contact', path: '/contact' }
      ]
    }
  };

  const socialPlatforms = [
    { 
      name: 'GitHub', 
      color: 'from-gray-400 to-gray-700',
      svg: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 .296C5.373.296 0 5.669 0 12.296c0 5.293 3.438 9.786 8.207 11.387.6.111.82-.26.82-.577 0-.285-.01-1.04-.016-2.04-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.757-1.333-1.757-1.089-.745.083-.73.083-.73 1.205.085 1.84 1.238 1.84 1.238 1.07 1.834 2.809 1.304 3.494.997.108-.775.418-1.304.76-1.605-2.665-.303-5.467-1.333-5.467-5.931 0-1.31.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23a11.5 11.5 0 013.003-.403c1.018.005 2.043.138 3.003.403 2.291-1.552 3.297-1.23 3.297-1.23.655 1.653.243 2.873.119 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.625-5.479 5.921.43.37.814 1.102.814 2.222 0 1.606-.015 2.901-.015 3.293 0 .319.216.694.825.576C20.565 22.08 24 17.587 24 12.296 24 5.669 18.627.296 12 .296z"/>
      </svg>
    }
  ];

  return (
    <footer className="relative overflow-hidden text-white">
      

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {/* Header Section with Enhanced Design */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 mb-8 shadow-lg">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            {/* Brand Section */}
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <img src="/logo.svg" alt="Career Elevator" className="w-12 h-12" />
              </div>
              <div className="flex flex-col">
                <h2 className="text-3xl font-bold text-white mb-1">
                  Career Elevator
                </h2>
                <p className="text-gray-300 text-sm flex items-center">
                  <TrendingUp className="w-4 h-4 mr-2 text-green-400" />
                  Elevating careers worldwide - completely free
                </p>
              </div>
            </div>

            {/* Newsletter Signup */}
            <div className="w-full lg:w-auto lg:max-w-md">
              <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-5">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-8 h-8 bg-yellow-400/20 rounded-full mb-3">
                    <Zap className="w-4 h-4 text-yellow-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    Stay Ahead of the Game
                  </h3>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    Subscribe to our mailing list.
                  </p>
                </div>
                <div className="space-y-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full bg-black/30 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all text-sm"
                  />
                  <button
                    onClick={handleSubscribe}
                    className={`w-full px-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center text-sm ${
                      isSubscribed 
                        ? 'bg-green-500 text-white' 
                        : 'bg-white/20 hover:bg-white/30 text-white hover:scale-105'
                    }`}
                  >
                    {isSubscribed ? (
                      <>
                        <Heart className="w-5 h-5 mr-2" />
                        Subscribed!
                      </>
                    ) : (
                      <>
                        <Mail className="w-5 h-5 mr-2" />
                        Subscribe Now
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Made with Love Section */}
          <div className="mt-6 pt-4 border-t border-white/10">
            <div className="flex items-center justify-center">
              <div className="flex items-center space-x-2 bg-white/5 rounded-full px-4 py-2 border border-white/10">
                <Heart className="w-4 h-4 text-red-500" fill="currentColor" />
                <span className="text-gray-300 font-medium text-sm">Made with love by Team Apex</span>
              </div>
            </div>
          </div>
        </div>

        {/* Links Grid with Enhanced Design */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {Object.entries(linkSections).map(([key, section]) => {
            const IconComponent = section.icon;
            return (
              <div
                key={key}
                className="group"
                onMouseEnter={() => setActiveSection(key)}
                onMouseLeave={() => setActiveSection(null)}
              >
                <div className={`backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-6 transition-all duration-300 hover:bg-white/10 hover:border-white/20 flex flex-col h-full ${
                  activeSection === key ? 'transform scale-105' : ''
                }`}>
                  <div className="flex items-center mb-6">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 transition-all duration-300 ${
                      activeSection === key ? 'bg-white/20' : 'bg-white/10'
                    }`}>
                      <IconComponent className={`w-5 h-5 transition-all duration-300 ${
                        activeSection === key ? 'text-white scale-110' : 'text-gray-400'
                      }`} />
                    </div>
                    <h4 className="text-lg font-bold capitalize text-white">{key}</h4>
                  </div>
                  <ul className="space-y-2 flex-grow">
                    {section.links.map((link, index) => (
                      <li key={index}>
                        {link.path === '#' ? (
                          <span className="text-gray-400 text-base flex items-center">
                            <span className="w-2 h-2 bg-gray-500 rounded-full mr-3" />
                            {link.name}
                          </span>
                        ) : (
                          <Link
                            to={link.path}
                            className="text-gray-400 hover:text-white transition-all duration-200 text-base flex items-center hover:translate-x-2 group"
                          >
                            <span className="w-2 h-2 bg-gray-500 rounded-full mr-3 group-hover:bg-white transition-colors" />
                            {link.name}
                            <ExternalLink className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Section with Enhanced Design */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-4">
            {/* Copyright and Links */}
            <div className="flex flex-col sm:flex-row items-center gap-3 text-xs">
              <div className="flex items-center space-x-2 bg-white/10 rounded-full px-4 py-2 border border-white/20">
                <Sparkles className="w-4 h-4 text-white" />
                <span className="text-white font-medium">© 2025 Career Elevator, Inc.</span>
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <Link 
                to="/sitemap" 
                className="text-gray-400 hover:text-white transition-colors hover:underline decoration-white font-medium"
              >
                Sitemap
              </Link>
            </div>

            {/* Social Media & Additional Links */}
            <div className="flex items-center space-x-4">
              {socialPlatforms.map((platform) => (
                <div
                  key={platform.name}
                  className="group relative"
                  title={platform.name}
                >
                  <div className="relative w-10 h-10 backdrop-blur-xl bg-white/10 border border-white/20 rounded-full flex items-center justify-center text-sm transition-all duration-300 group-hover:scale-110 group-hover:bg-white/20">
                    {platform.svg}
                  </div>
                </div>
              ))}
              
              {/* Scroll to Top Button */}
              <button
                onClick={scrollToTop}
                className="group relative"
                title="Scroll to top"
              >
                <div className="relative w-10 h-10 backdrop-blur-xl bg-white/10 border border-white/20 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-white/20 group-hover:-translate-y-1">
                  <ArrowUp className="w-5 h-5 text-white group-hover:animate-bounce" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Custom CSS for animations */}
      <style>{`
        @keyframes gridMove {
          0% { transform: translate(0, 0); }
          100% { transform: translate(50px, 50px); }
        }
        
        .group-link:hover {
          transform: translateX(4px);
        }
      `}</style>
    </footer>
  );
};

export default Footer;
