import React from 'react';
import { ArrowLeft, Mic, FileText, Target, Users, Clock, Star, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const About: React.FC = () => {
  const features = [
    {
      icon: FileText,
      image: "/text-format.png",
      title: "Text-Based Interviews",
      description: "Practice with structured text interviews featuring customizable question types, experience levels, and industry focus areas.",
      benefits: [
        "Multiple interview types (Technical, Behavioral, HR, System Design)",
        "Experience level customization (Entry, Mid, Senior)",
        "Industry-specific questions and scenarios",
        "Flexible question count (5-50 questions)",
        "Detailed answer analysis and feedback"
      ]
    },
    {
      icon: Mic,
      image: "/ai (1).png",
      title: "Voice-Based Interviews",
      description: "Experience realistic voice interviews with advanced AI that simulates natural conversation flow and provides real-time feedback.",
      benefits: [
        "Real-time voice recognition and processing",
        "Natural conversation flow with AI",
        "Multiple AI interviewer personalities",
        "Voice analysis and improvement suggestions",
        "Session recording and playback capabilities"
      ]
    }
  ];

  const stats = [
    { icon: Users, image: "/personalized.png", label: "Active Users", value: "10,000+" },
    { icon: Target, image: "/real-time.png", label: "Success Rate", value: "85%" },
    { icon: Clock, image: "/results.png", label: "Avg. Session Time", value: "25 min" },
    { icon: Star, image: "/user-rating.png", label: "User Rating", value: "4.8/5" }
  ];

  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Software Engineer at Google",
      content: "The voice interview feature helped me practice for my Google interview. The AI responses were so realistic that I felt confident during the actual interview.",
      rating: 5
    },
    {
      name: "Michael Rodriguez",
      role: "Product Manager at Microsoft",
      content: "The text interview practice with customizable scenarios was perfect for preparing for different types of interviews. Highly recommended!",
      rating: 5
    },
    {
      name: "Emily Johnson",
      role: "Data Scientist at Amazon",
      content: "The AI feedback was incredibly detailed and helped me identify areas for improvement. I landed my dream job thanks to this platform.",
      rating: 5
    }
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
            <h1 className="text-3xl font-bold text-gray-900">About AI Interview Prep</h1>
          </div>
        </div>

        {/* Hero Section */}
        <div className="bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 rounded-2xl p-8 mb-12">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Master Your Interviews with AI
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Our AI-powered interview preparation platform offers two comprehensive approaches to help you succeed: 
              structured text-based practice and realistic voice-based simulations.
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <div key={index} className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg">
                    <div className="flex items-center justify-center mb-2">
                      {stat.image ? (
                        <img src={stat.image} alt={stat.label} className="w-8 h-8 object-contain" />
                      ) : (
                        <IconComponent className="h-6 w-6 text-purple-600" />
                      )}
                    </div>
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">Our Interview Solutions</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div key={index} className="bg-white rounded-2xl shadow-lg p-8 flex flex-col h-full">
                  <div className="flex items-center mb-6">
                    <div className="w-16 h-16 rounded-xl mr-4 flex items-center justify-center bg-gray-50">
                      <img src={feature.image} alt={feature.title} className="w-12 h-12 object-contain" />
                    </div>
                    <h4 className="text-xl font-bold text-gray-900">{feature.title}</h4>
                  </div>
                  
                  <p className="text-gray-600 mb-6 leading-relaxed flex-grow">
                    {feature.description}
                  </p>
                  
                  <div className="space-y-3 mt-auto">
                    {feature.benefits.map((benefit, idx) => (
                      <div key={idx} className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-gray-700">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">How Our Platform Works</h3>
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-white/80 backdrop-blur-sm shadow-lg">
                  <img src="/personalized.png" alt="Choose Your Method" className="w-12 h-12 object-contain" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Choose Your Method</h4>
                <p className="text-gray-600">
                  Select between text-based practice for structured learning or voice interviews for realistic simulation.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-white/80 backdrop-blur-sm shadow-lg">
                  <img src="/real-time.png" alt="Customize Your Experience" className="w-12 h-12 object-contain" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Customize Your Experience</h4>
                <p className="text-gray-600">
                  Configure interview type, experience level, industry focus, and question count to match your needs.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-white/80 backdrop-blur-sm shadow-lg">
                  <img src="/results.png" alt="Practice & Improve" className="w-12 h-12 object-contain" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Practice & Improve</h4>
                <p className="text-gray-600">
                  Engage in realistic interview scenarios and receive detailed feedback to improve your performance.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Testimonials */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">What Our Users Say</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4 leading-relaxed">
                  "{testimonial.content}"
                </p>
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-500">{testimonial.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        
      </div>
    </div>
  );
};

export default About;
