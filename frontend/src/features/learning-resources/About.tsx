import React from 'react';

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            About Learning Resources
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Your comprehensive library of curated learning materials to accelerate your career growth and professional development.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
            <div className="flex items-center mb-6">
              <img 
                src="/learning-resources/library.png" 
                alt="Curated Content"
                className="h-12 w-12 object-contain mr-4"
              />
              <h2 className="text-2xl font-bold text-gray-900">Curated Content</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Every resource in our library is carefully selected and vetted by industry experts. 
              We ensure that you have access to the most relevant, up-to-date, and high-quality 
              learning materials for your professional journey.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
            <div className="flex items-center mb-6">
              <img 
                src="/learning-resources/community.png" 
                alt="Community Driven"
                className="h-12 w-12 object-contain mr-4"
              />
              <h2 className="text-2xl font-bold text-gray-900">Community Driven</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Our resource library grows with contributions from professionals across various industries. 
              Share your favorite resources and help others discover valuable learning materials 
              that have helped shape your career.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
            <div className="flex items-center mb-6">
              <img 
                src="/learning-resources/goal.png" 
                alt="Goal-Oriented"
                className="h-12 w-12 object-contain mr-4"
              />
              <h2 className="text-2xl font-bold text-gray-900">Goal-Oriented</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Whether you're looking to learn a new skill, prepare for interviews, or advance 
              in your current role, our resources are organized to help you achieve your 
              specific career objectives efficiently.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
            <div className="flex items-center mb-6">
              <img 
                src="/learning-resources/quality.png" 
                alt="Quality Assured"
                className="h-12 w-12 object-contain mr-4"
              />
              <h2 className="text-2xl font-bold text-gray-900">Quality Assured</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Each resource undergoes a thorough review process to ensure accuracy, relevance, 
              and educational value. We maintain high standards to provide you with only 
              the best learning materials.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Our Mission</h2>
          <p className="text-lg text-gray-600 text-center leading-relaxed max-w-4xl mx-auto">
            We believe that access to quality learning resources should be universal. Our mission is to democratize 
            professional development by providing a centralized platform where individuals can discover, share, 
            and access the best learning materials across all industries and skill levels.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="text-center">
            <img 
              src="/learning-resources/innovation.png" 
              alt="Innovation"
              className="h-12 w-12 object-contain mx-auto mb-4"
            />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Innovation</h3>
            <p className="text-gray-600">
              We continuously evolve our platform to provide cutting-edge learning experiences.
            </p>
          </div>

          <div className="text-center">
            <img 
              src="/learning-resources/browse.png" 
              alt="Accessibility"
              className="h-12 w-12 object-contain mx-auto mb-4"
            />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Accessibility</h3>
            <p className="text-gray-600">
              Learning resources are accessible to everyone, regardless of background or location.
            </p>
          </div>

          <div className="text-center">
            <img 
              src="/learning-resources/community.png" 
              alt="Community"
              className="h-12 w-12 object-contain mx-auto mb-4"
            />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Community</h3>
            <p className="text-gray-600">
              We foster a supportive community where learners help each other grow and succeed.
            </p>
          </div>
        </div>

        
      </div>
    </div>
  );
}
