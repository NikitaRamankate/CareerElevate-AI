import React from 'react';
import { ArrowLeft, Mic, ExternalLink, Play, Volume2, Clock, Users, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

const VoiceInterview: React.FC = () => {
  const handleRedirectToVoicePlatform = () => {
    window.open('https://ai-interview-speaking.vercel.app', '_blank', 'noopener,noreferrer');
  };

  const features = [
    {
      icon: Mic,
      title: "Real-time Voice Recognition",
      description: "Advanced AI processes your speech in real-time for natural conversation flow"
    },
    {
      icon: Volume2,
      title: "Natural Conversation",
      description: "Experience realistic interview scenarios with human-like AI responses"
    },
    {
      icon: Clock,
      title: "Flexible Timing",
      description: "Practice at your own pace with adaptive timing and pause capabilities"
    },
    {
      icon: Users,
      title: "Multiple Interviewers",
      description: "Interact with different AI personalities and interview styles"
    }
  ];

  const benefits = [
    "Build confidence through realistic practice",
    "Improve your speaking and communication skills",
    "Get instant feedback on your responses",
    "Practice with industry-specific scenarios",
    "Record and review your interview sessions",
    "Track your progress over time"
  ];

  const stats = [
    { label: "Voice Accuracy", value: "98%" },
    { label: "Response Time", value: "< 2s" },
    { label: "Languages", value: "10+" },
    { label: "User Rating", value: "4.9/5" }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link to="/ai-interview-prep" className="flex items-center text-gray-600 hover:text-gray-900 mr-6">
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Interview Prep
          </Link>
          <div className="flex items-center">
            <div className="w-16 h-16 rounded-xl mr-3 flex items-center justify-center bg-white/80 backdrop-blur-sm shadow-lg">
              <img src="/main-logo.png" alt="Career Elevator" className="w-12 h-12 object-contain" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Voice Interview Platform</h1>
          </div>
        </div>

        {/* Hero Section */}
        <div className="bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 rounded-2xl p-8 mb-12">
          <div className="text-center">
            <div className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center bg-white/80">
              <img src="/ai (1).png" alt="Voice Interview" className="w-16 h-16 object-contain" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Experience Realistic Voice Interviews
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Practice with our advanced AI voice interview platform. Experience natural conversation flow, 
              real-time feedback, and realistic interview scenarios that prepare you for success.
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg">
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/mock-interview"
                className="btn btn-primary btn-lg"
              >
                <Mic className="h-5 w-5" />
                Start Built-in Voice Mock Interview
              </Link>
              <button
                onClick={handleRedirectToVoicePlatform}
                className="btn btn-secondary btn-lg"
              >
                <Play className="h-4 w-4" />
                External Speaking Lab
                <ExternalLink className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Features */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Platform Features</h3>
            <div className="space-y-6">
              {features.map((feature, index) => {
                const IconComponent = feature.icon;
                return (
                  <div key={index} className="flex items-start">
                    <div className="bg-gradient-to-r from-purple-500 to-violet-600 p-2 rounded-lg mr-4 flex-shrink-0">
                      <IconComponent className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">{feature.title}</h4>
                      <p className="text-gray-600">{feature.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Benefits */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Key Benefits</h3>
            <div className="space-y-4">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center">
                  <div className="w-2 h-2 bg-gradient-to-r from-purple-500 to-violet-600 rounded-full mr-3"></div>
                  <span className="text-gray-700">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="mt-12 bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4 rounded-2xl w-fit mx-auto mb-4">
                <span className="text-2xl font-bold text-white">1</span>
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Choose Your Scenario</h4>
              <p className="text-gray-600">
                Select from various interview types, industries, and difficulty levels to match your needs.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-gradient-to-r from-purple-500 to-violet-600 p-4 rounded-2xl w-fit mx-auto mb-4">
                <span className="text-2xl font-bold text-white">2</span>
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Start Speaking</h4>
              <p className="text-gray-600">
                Begin your voice interview with natural conversation flow and real-time AI responses.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-4 rounded-2xl w-fit mx-auto mb-4">
                <span className="text-2xl font-bold text-white">3</span>
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Get Feedback</h4>
              <p className="text-gray-600">
                Receive detailed analysis, scores, and improvement suggestions after each session.
              </p>
            </div>
          </div>
        </div>

        
      </div>
    </div>
  );
};

export default VoiceInterview;
