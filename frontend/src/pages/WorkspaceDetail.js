import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiMapPin, FiUsers, FiWifi, FiCoffee, FiStar, FiCalendar, FiCheck, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';

const WorkspaceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [showAllReviews, setShowAllReviews] = useState(false);

  useEffect(() => {
    fetchWorkspace();
    fetchReviews();
  }, [id]);

  const fetchWorkspace = async () => {
    try {
      const response = await axios.get(`/workspaces/${id}`);
      setWorkspace(response.data.workspace);
    } catch (error) {
      toast.error('Failed to load workspace details');
      navigate('/workspaces');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`/reviews/workspace/${id}`);
      setReviews(response.data.reviews);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const getAmenityIcon = (amenity) => {
    switch (amenity.toLowerCase()) {
      case 'wifi':
      case 'internet':
        return <FiWifi className="h-5 w-5" />;
      case 'coffee':
      case 'kitchen':
        return <FiCoffee className="h-5 w-5" />;
      case 'parking':
        return <FiMapPin className="h-5 w-5" />;
      default:
        return <FiUsers className="h-5 w-5" />;
    }
  };

  const getAvailabilityStatus = (day) => {
    const availability = workspace.availability[day];
    if (!availability || !availability.isAvailable) {
      return { status: 'closed', text: 'Closed' };
    }
    return { 
      status: 'open', 
      text: `${availability.start} - ${availability.end}` 
    };
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-screen" />;
  }

  if (!workspace) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Workspace Not Found</h2>
          <p className="text-gray-600 mb-4">The workspace you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/workspaces')}
            className="btn-primary"
          >
            Browse Workspaces
          </button>
        </div>
      </div>
    );
  }

  const displayedReviews = showAllReviews ? reviews : reviews.slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50 w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 w-full">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4 sm:mb-6 text-sm sm:text-base"
        >
          ← Back to search results
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6 lg:space-y-8">
            {/* Images */}
            <div className="card">
              {workspace.images && workspace.images.length > 0 ? (
                <div>
                  <img
                    src={workspace.images[selectedImage].url}
                    alt={workspace.title}
                    className="w-full h-48 sm:h-64 md:h-80 lg:h-96 object-cover rounded-lg mb-4"
                  />
                  {workspace.images.length > 1 && (
                    <div className="flex space-x-2 overflow-x-auto">
                      {workspace.images.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedImage(index)}
                          className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden ${
                            selectedImage === index ? 'ring-2 ring-primary-600' : ''
                          }`}
                        >
                          <img
                            src={image.url}
                            alt={`${workspace.title} ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                  <span className="text-gray-400 text-lg">No Images Available</span>
                </div>
              )}
            </div>

            {/* Basic Info */}
            <div className="card">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4 gap-4">
                <div className="flex-1">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">{workspace.title}</h1>
                  <div className="flex items-center text-gray-600 mb-2 text-xs sm:text-sm">
                    <FiMapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="truncate">{workspace.address.city}, {workspace.address.state}</span>
                  </div>
                  <div className="flex items-center text-gray-600 text-xs sm:text-sm">
                    <FiUsers className="h-4 w-4 sm:h-5 sm:w-5 mr-2 flex-shrink-0" />
                    <span>Capacity: {workspace.capacity} people</span>
                  </div>
                </div>
                <div className="text-left sm:text-right flex-shrink-0">
                  <div className="text-lg sm:text-xl font-bold text-primary-600">
                    ₹{workspace.pricing.hourly}
                  </div>
                  <div className="text-xs text-gray-500">per hour</div>
                </div>
              </div>

              <div className="flex items-center space-x-4 mb-6">
                <div className="flex items-center">
                  <FiStar className="h-5 w-5 text-yellow-400 mr-1" />
                  <span className="text-sm sm:text-base font-medium">{workspace.rating.average.toFixed(1)}</span>
                      <span className="text-sm sm:text-base text-gray-500 ml-1">({workspace.rating.count} reviews)</span>
                </div>
                <span className="px-2 py-1 bg-primary-100 text-primary-800 text-xs sm:text-sm rounded-full capitalize">
                  {workspace.category}
                </span>
              </div>

              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">{workspace.description}</p>
            </div>

            {/* Amenities */}
            <div className="card">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 mb-4">Amenities</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {workspace.amenities.map((amenity, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="text-primary-600">
                      {getAmenityIcon(amenity.name)}
                    </div>
                    <div>
                      <div className="text-sm sm:text-base font-medium text-gray-900">{amenity.name}</div>
                      {amenity.description && (
                        <div className="text-xs sm:text-sm text-gray-600">{amenity.description}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div className="card">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 mb-4">Availability</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => {
                  const availability = getAvailabilityStatus(day);
                  return (
                    <div key={day} className="flex items-center justify-between py-2">
                      <span className="text-sm sm:text-base font-medium text-gray-900 capitalize">{day}</span>
                      <span className={`text-sm sm:text-base ${
                        availability.status === 'open' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {availability.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Rules */}
            {workspace.rules && workspace.rules.length > 0 && (
              <div className="card">
                <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 mb-4">Rules</h2>
                <ul className="space-y-2">
                  {workspace.rules.map((rule, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <FiCheck className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm sm:text-base text-gray-700">{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Reviews */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900">Reviews</h2>
                <div className="flex items-center">
                  <FiStar className="h-5 w-5 text-yellow-400 mr-1" />
                  <span className="text-sm sm:text-base font-medium">{workspace.rating.average.toFixed(1)}</span>
                  <span className="text-sm sm:text-base text-gray-500 ml-1">({workspace.rating.count})</span>
                </div>
              </div>

              {reviews.length === 0 ? (
                <p className="text-sm sm:text-base text-gray-500 text-center py-8">No reviews yet</p>
              ) : (
                <div className="space-y-6">
                  {displayedReviews.map((review) => (
                    <div key={review._id} className="border-b border-gray-200 pb-6 last:border-b-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                            {review.user.avatar ? (
                              <img
                                src={review.user.avatar.url}
                                alt={review.user.name}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <span className="text-primary-600 font-medium">
                                {review.user.name.charAt(0)}
                              </span>
                            )}
                          </div>
                          <div>
                            <div className="text-sm sm:text-base font-medium text-gray-900">{review.user.name}</div>
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <FiStar
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < review.rating.overall ? 'text-yellow-400' : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="text-xs sm:text-sm text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <p className="text-sm sm:text-base text-gray-700">{review.comment}</p>
                    </div>
                  ))}
                  
                  {reviews.length > 3 && (
                    <button
                      onClick={() => setShowAllReviews(!showAllReviews)}
                      className="text-primary-600 hover:text-primary-700 font-medium"
                    >
                      <span className="text-sm sm:text-base">{showAllReviews ? 'Show Less' : `Show All ${reviews.length} Reviews`}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 order-first lg:order-last">
            <div className="card lg:sticky lg:top-8">
              <div className="text-center mb-6">
                <div className="text-xl sm:text-2xl font-bold text-primary-600 mb-2">
                  ₹{workspace.pricing.hourly}
                </div>
                <div className="text-sm sm:text-base text-gray-600">per hour</div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-gray-600">Daily Rate:</span>
                  <span className="font-medium">₹{workspace.pricing.daily}</span>
                </div>
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-gray-600">Capacity:</span>
                  <span className="font-medium">{workspace.capacity} people</span>
                </div>
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-gray-600">Category:</span>
                  <span className="font-medium capitalize">{workspace.category}</span>
                </div>
              </div>

              <button
                onClick={() => navigate(`/booking/${workspace._id}`)}
                className="w-full btn-primary flex items-center justify-center space-x-2"
              >
                <FiCalendar className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>Book Now</span>
              </button>

              {user && user.role === 'provider' && workspace.provider._id === user.id && (
                <button
                  onClick={() => navigate(`/my-workspaces/${workspace._id}/edit`)}
                  className="w-full btn-outline mt-3"
                >
                  Edit Workspace
                </button>
              )}

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="font-medium text-gray-900 mb-3">Provider</h3>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    {workspace.provider.avatar ? (
                      <img
                        src={workspace.provider.avatar.url}
                        alt={workspace.provider.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-primary-600 font-medium">
                        {workspace.provider.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-medium text-gray-900">{workspace.provider.name}</div>
                    <div className="text-xs sm:text-sm text-gray-500">Workspace Provider</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceDetail;
