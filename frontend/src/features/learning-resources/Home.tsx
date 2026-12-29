import { Link } from 'react-router-dom';
import { BookOpen, Filter, Star, Users } from 'lucide-react';

export default function Home() {
  const stats = [
    { label: 'Total Resources', value: '12+', icon: BookOpen },
    { label: 'Categories', value: '6+', icon: Filter },
    { label: 'Resource Types', value: '4+', icon: Star },
    { label: 'Active Users', value: '500+', icon: Users }
  ];

  const features = [
    {
      icon: '/learning-resources/search.png',
      title: 'Smart Search',
      description: 'Find exactly what you need with our intelligent search and filtering system.'
    },
    {
      icon: '/learning-resources/curated.png',
      title: 'Curated Content',
      description: 'Hand-picked resources from industry experts and professionals.'
    },
    {
      icon: '/learning-resources/growth.png',
      title: 'Career Growth',
      description: 'Resources designed to accelerate your professional development.'
    },
    {
      icon: '/learning-resources/quality.png',
      title: 'Quality Assured',
      description: 'Every resource is vetted for accuracy and educational value.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-8">
            <img 
              src="/learning-resources/library.png" 
              alt="Learning Resources Library"
              className="h-24 w-24 md:h-32 md:w-32 object-contain"
            />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Welcome to Learning Resources
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Discover, learn, and grow with our comprehensive library of curated educational resources 
            designed to accelerate your career development.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/learning-resources/resources"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-gray-800 to-gray-900 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-gray-800/50 transition-all duration-300 hover:scale-105"
            >
              <img 
                src="/learning-resources/browse.png" 
                alt="Browse Resources"
                className="w-5 h-5 object-contain"
              />
              Browse Resources
            </Link>
            <Link
              to="/learning-resources/about"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-gray-900 font-semibold rounded-lg border border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all"
            >
              Learn More
            </Link>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 text-center">
                <div className="bg-gray-100 p-3 rounded-xl w-12 h-12 mx-auto mb-4 flex items-center justify-center">
                  <Icon className="h-6 w-6 text-gray-700" />
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why Choose Our Learning Resources?
          </h2>
          <p className="text-xl text-gray-600">
            We provide everything you need to succeed in your professional journey
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => {
            return (
              <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
                <div className="mb-4 flex items-center justify-start">
                  <img 
                    src={feature.icon} 
                    alt={feature.title}
                    className="h-12 w-12 object-contain"
                  />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Categories Preview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Explore by Category
          </h2>
          <p className="text-xl text-gray-600">
            Find resources tailored to your specific area of interest
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { name: 'Frontend Development', count: '4 resources', icon: '/learning-resources/frontend.png' },
            { name: 'Backend Development', count: '3 resources', icon: '/learning-resources/backend.png' },
            { name: 'Web Development', count: '3 resources', icon: '/learning-resources/web dev.png' },
            { name: 'Database', count: '1 resource', icon: '/learning-resources/database-storage.png' },
            { name: 'DevOps', count: '1 resource', icon: '/learning-resources/dev-ops.png' },
            { name: 'Documentation', count: 'Multiple', icon: '/learning-resources/documentation.png' }
          ].map((category, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
              <div className="mb-4 flex items-center justify-start">
                <img 
                  src={category.icon} 
                  alt={category.name}
                  className="h-12 w-12 object-contain"
                />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{category.name}</h3>
              <p className="text-gray-600">{category.count}</p>
            </div>
          ))}
        </div>
      </div>

      
    </div>
  );
}
