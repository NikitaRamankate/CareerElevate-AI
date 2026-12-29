import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, Users, Award, TrendingUp, Heart, Zap, Globe, Code, ArrowLeft } from 'lucide-react';
import Footer from '../shared/components/Footer';

const About = () => {
  const navigate = useNavigate();
  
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
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-center mb-8">
            <img src="/logo.svg" alt="Career Elevator" className="w-16 h-16 mr-6" />
            <h1 className="text-5xl md:text-6xl font-bold">
              About{' '}
              <span className="text-white">
                Career Elevator
              </span>
            </h1>
          </div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            A passion project developed by 4 college students to democratize career success. 
            We're revolutionizing career development with AI-powered tools that help professionals 
            navigate the modern job market with confidence and intelligence - completely free for everyone.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">Our Mission</h2>
              <p className="text-lg text-gray-300 mb-6 leading-relaxed">
                As college students, we understand the challenges of entering the job market. Our mission is to 
                democratize career success by providing completely free, accessible, intelligent tools that level 
                the playing field for job seekers worldwide. We believe everyone deserves the opportunity to 
                showcase their potential and advance their career, regardless of their financial situation.
              </p>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                  <span className="text-gray-300">AI-powered career optimization</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                  <span className="text-gray-300">Data-driven insights and recommendations</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                  <span className="text-gray-300">Completely free tools for everyone</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="bg-white/10 rounded-2xl p-4 mb-4">
                      <Users className="w-8 h-8 text-white mx-auto" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">10K+</h3>
                    <p className="text-gray-400">Active Users</p>
                  </div>
                  <div className="text-center">
                    <div className="bg-white/10 rounded-2xl p-4 mb-4">
                      <Award className="w-8 h-8 text-white mx-auto" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">95%</h3>
                    <p className="text-gray-400">Success Rate</p>
                  </div>
                  <div className="text-center">
                    <div className="bg-white/10 rounded-2xl p-4 mb-4">
                      <TrendingUp className="w-8 h-8 text-white mx-auto" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">50+</h3>
                    <p className="text-gray-400">Countries</p>
                  </div>
                  <div className="text-center">
                    <div className="bg-white/10 rounded-2xl p-4 mb-4">
                      <Zap className="w-8 h-8 text-white mx-auto" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">24/7</h3>
                    <p className="text-gray-400">AI Support</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Our Values</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              The principles that guide everything we do at Career Elevator
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center">
              <div className="bg-white/10 rounded-2xl p-4 w-fit mx-auto mb-6">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Empathy</h3>
              <p className="text-gray-300 leading-relaxed">
                We understand the challenges of career growth and design our tools with genuine care for our users' success.
              </p>
            </div>
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center">
              <div className="bg-white/10 rounded-2xl p-4 w-fit mx-auto mb-6">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Accessibility</h3>
              <p className="text-gray-300 leading-relaxed">
                Career advancement should be accessible to everyone, regardless of background, location, or experience level.
              </p>
            </div>
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center">
              <div className="bg-white/10 rounded-2xl p-4 w-fit mx-auto mb-6">
                <Code className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Innovation</h3>
              <p className="text-gray-300 leading-relaxed">
                We continuously push the boundaries of what's possible with AI and technology to serve our users better.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Meet Team Apex</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Four passionate college students dedicated to transforming careers worldwide - completely free
            </p>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-12 text-center">
            <div className="flex items-center justify-center mb-8">
              <Heart className="w-8 h-8 text-red-500 mr-3" />
              <span className="text-2xl font-semibold">Made with Love by Team Apex</span>
            </div>
            <p className="text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">
              We're four college students who experienced firsthand the challenges of job hunting and career development. 
              Frustrated by expensive tools and barriers to entry, we decided to build Career Elevator as a completely 
              free platform. Our diverse backgrounds in computer science, design, and business come together to create 
              tools that make a real difference in people's professional lives.
            </p>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default About;
