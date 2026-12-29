import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, BookOpen, Tag } from 'lucide-react';
import resourcesData from '../../shared/data/resources.json';
import { Resource } from '../../shared/types/resource';

export default function ResourceDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const resource = resourcesData.find((r: Resource) => r.id === Number(id));

  if (!resource) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Resource Not Found</h1>
          <p className="text-gray-600 mb-8">The resource you're looking for doesn't exist.</p>
          <Link
            to="/learning-resources/resources"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-800 to-gray-900 text-white font-semibold rounded-lg hover:from-gray-700 hover:to-gray-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Resources
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 pt-16 pb-4 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back
        </button>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-lg">
          <div className="relative h-48 sm:h-56 overflow-hidden bg-gray-100">
            <img
              src={resource.imageUrl}
              alt={resource.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-4 md:p-6">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-50 text-gray-700 border border-gray-200 text-sm">
                <BookOpen className="w-3 h-3" />
                {resource.type}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-50 text-gray-700 border border-gray-200 text-sm">
                <Tag className="w-3 h-3" />
                {resource.category}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              {resource.title}
            </h1>

            <p className="text-base text-gray-700 mb-4 leading-relaxed line-clamp-3">
              {resource.description}
            </p>

            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 mb-4">
              <h2 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
                Resource Link
              </h2>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-gray-700 break-all transition-colors underline text-sm"
              >
                {resource.url}
              </a>
            </div>

            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gray-800 to-gray-900 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-gray-800/50 transition-all duration-300 text-sm"
            >
              <span>Visit Resource</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
            <div className="flex flex-wrap gap-3 text-xs text-gray-600">
              <div>
                <span className="font-semibold text-gray-900">Category:</span> {resource.category}
              </div>
              <div>
                <span className="font-semibold text-gray-900">Type:</span> {resource.type}
              </div>
              <div>
                <span className="font-semibold text-gray-900">ID:</span> #{resource.id}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <Link
            to="/learning-resources/resources"
            className="inline-flex items-center gap-2 px-4 py-2 bg-white text-gray-900 font-semibold rounded-lg border border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all text-sm"
          >
            Explore More Resources
          </Link>
        </div>
      </div>
    </div>
  );
}