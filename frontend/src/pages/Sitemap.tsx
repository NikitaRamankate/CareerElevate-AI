import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Map, ArrowRight, Rocket, Globe, Users, Award, Heart, ArrowLeft } from 'lucide-react';
import Footer from '../shared/components/Footer';

const Sitemap = () => {
  const navigate = useNavigate();
  
  const siteStructure = {
    platform: {
      title: 'Platform',
      icon: Rocket,
      links: [
        { name: 'Home', path: '/', description: 'Landing page with features overview' },
        { name: 'Features', path: '/features', description: 'Comprehensive feature overview' },
        { name: 'Pricing', path: '/pricing', description: 'Free forever pricing model' },
        { name: 'Resources', path: '/learning-resources', description: 'Educational content and guides' },
        { name: 'Sitemap', path: '/sitemap', description: 'Complete site navigation' }
      ]
    },
    ecosystem: {
      title: 'Ecosystem',
      icon: Globe,
      links: [
        { name: 'Learning Resources', path: '/learning-resources', description: 'Educational content and guides' },
        { name: 'AI Interview Prep', path: '/ai-interview-prep', description: 'AI-powered mock interviews and practice' },
        { name: 'Company Prep', path: '/company-prep', description: 'Company-specific preparation tools' },
        { name: 'Profile Dashboard', path: '/profile', description: 'User profile and progress tracking' }
      ]
    },
    support: {
      title: 'Support',
      icon: Users,
      links: [
        { name: 'Support', path: '/support', description: 'Help center and support options' }
      ]
    },
    company: {
      title: 'Company',
      icon: Award,
      links: [
        { name: 'About', path: '/about', description: 'Learn about Career Elevator and Team Apex' },
        { name: 'Company', path: '/company', description: 'Company information and values' },
        { name: 'Contact', path: '/contact', description: 'Get in touch with our team' }
      ]
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Back Button - Absolute Position */}
      <button 
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 z-20 flex items-center gap-2 bg-white/10 backdrop-blur-md text-white px-4 py-2.5 rounded-full hover:bg-white/20 transition-all duration-300 group border border-white/20 shadow-lg"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="font-medium">Back</span>
      </button>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20">
        <div className="relative max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center mb-8">
            <img src="/logo.svg" alt="Career Elevator" className="w-16 h-16 mr-6" />
            <h1 className="text-5xl md:text-6xl font-bold">
              Site{' '}
              <span className="text-white">
                Map
              </span>
            </h1>
          </div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Navigate through all pages and features of Career Elevator. Find everything you need to advance your career.
          </p>
        </div>
      </section>

      {/* Sitemap Content */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {Object.entries(siteStructure).map(([key, section]) => {
              const IconComponent = section.icon;
              return (
                <div
                  key={key}
                  className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 hover:bg-white/10 hover:border-white/20 transition-all duration-300"
                >
                  <div className="flex items-center mb-6">
                    <div className="bg-white/10 rounded-xl p-3 mr-4">
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">{section.title}</h2>
                  </div>
                  
                  <div className="space-y-3">
                    {section.links.map((link, index) => (
                      <div
                        key={index}
                        className="group flex items-start space-x-3 p-3 rounded-xl hover:bg-white/5 transition-all duration-200"
                      >
                        <ArrowRight className="w-4 h-4 text-white mt-1 group-hover:translate-x-1 transition-transform" />
                        <div className="flex-1">
                          {link.external ? (
                            <a
                              href={link.path}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-white hover:text-gray-300 transition-colors font-medium"
                            >
                              {link.name}
                            </a>
                          ) : (
                            <Link
                              to={link.path}
                              className="text-white hover:text-gray-300 transition-colors font-medium"
                            >
                              {link.name}
                            </Link>
                          )}
                          <p className="text-gray-400 text-sm mt-1">{link.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-20 bg-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Site Overview</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Career Elevator offers comprehensive career development tools - completely free
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-white/10 rounded-2xl p-6 w-fit mx-auto mb-4">
                <Rocket className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-2">5</h3>
              <p className="text-gray-400">Platform Pages</p>
            </div>
            <div className="text-center">
              <div className="bg-white/10 rounded-2xl p-6 w-fit mx-auto mb-4">
                <Globe className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-2">4</h3>
              <p className="text-gray-400">Ecosystem Features</p>
            </div>
            <div className="text-center">
              <div className="bg-white/10 rounded-2xl p-6 w-fit mx-auto mb-4">
                <Users className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-2">1</h3>
              <p className="text-gray-400">Support Center</p>
            </div>
            <div className="text-center">
              <div className="bg-white/10 rounded-2xl p-6 w-fit mx-auto mb-4">
                <Award className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-2">3</h3>
              <p className="text-gray-400">Company Pages</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl p-12 text-center">
            <h2 className="text-4xl font-bold mb-4">Ready to Explore?</h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Start your career development journey with Career Elevator - completely free
            </p>
            <div className="flex items-center justify-center">
              <Heart className="w-6 h-6 text-white mr-2" />
              <span className="text-white font-semibold">Made with love by Team Apex</span>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Sitemap;
