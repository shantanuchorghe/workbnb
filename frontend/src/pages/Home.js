import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiMapPin, FiUsers, FiWifi, FiCoffee, FiStar } from 'react-icons/fi';
import LoadingSpinner from '../components/Common/LoadingSpinner';

const Home = () => {
  const [featuredWorkspaces, setFeaturedWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState({
    location: '',
    category: '',
    guests: 1
  });

  useEffect(() => {
    fetchFeaturedWorkspaces();
  }, []);

  const fetchFeaturedWorkspaces = async () => {
    try {
      const response = await axios.get('/workspaces/featured');
      setFeaturedWorkspaces(response.data.workspaces);
    } catch (error) {
      console.error('Error fetching featured workspaces:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    if (searchQuery.location) queryParams.append('location', searchQuery.location);
    if (searchQuery.category) queryParams.append('category', searchQuery.category);
    if (searchQuery.guests > 1) queryParams.append('capacity', searchQuery.guests);
    
    window.location.href = `/workspaces?${queryParams.toString()}`;
  };

  const getAmenityIcon = (amenity) => {
    switch (amenity.toLowerCase()) {
      case 'wifi':
      case 'internet':
        return <FiWifi className="h-4 w-4" />;
      case 'coffee':
      case 'kitchen':
        return <FiCoffee className="h-4 w-4" />;
      case 'parking':
        return <FiMapPin className="h-4 w-4" />;
      default:
        return <FiUsers className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 w-full">
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 px-2">
              Find Your Perfect
              <span className="block text-primary-200">Workspace</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-primary-100 mb-6 sm:mb-8 max-w-3xl mx-auto px-4">
              Book professional workspaces, meeting rooms, and co-working spaces for your next project or event.
            </p>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="max-w-4xl mx-auto px-4">
              <div className="bg-white rounded-lg shadow-xl p-4 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                      Location
                    </label>
                    <div className="relative">
                      <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="City, state, or country"
                        value={searchQuery.location}
                        onChange={(e) => setSearchQuery({ ...searchQuery, location: e.target.value })}
                        className="input-field pl-10"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                      Type
                    </label>
                    <select
                      value={searchQuery.category}
                      onChange={(e) => setSearchQuery({ ...searchQuery, category: e.target.value })}
                      className="input-field"
                    >
                      <option value="">All Types</option>
                      <option value="co-working">Co-working</option>
                      <option value="meeting-room">Meeting Room</option>
                      <option value="private-office">Private Office</option>
                      <option value="event-space">Event Space</option>
                      <option value="hot-desk">Hot Desk</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                      Guests
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={searchQuery.guests}
                      onChange={(e) => setSearchQuery({ ...searchQuery, guests: parseInt(e.target.value) })}
                      className="input-field"
                    />
                  </div>
                </div>
                
                <button
                  type="submit"
                  className="w-full sm:w-auto mt-4 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 sm:px-8 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
                >
                  <FiSearch className="h-5 w-5" />
                  <span>Search Workspaces</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-16 bg-white w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              Why Choose Workbnb?
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-gray-600 max-w-2xl mx-auto px-4">
              We make it easy to find and book professional workspaces that meet your specific needs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiSearch className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 mb-2">
                Easy Search & Booking
              </h3>
              <p className="text-sm sm:text-base text-gray-600">
                Find workspaces with advanced filters and book instantly with secure online payments.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiStar className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 mb-2">
                Verified Spaces
              </h3>
              <p className="text-sm sm:text-base text-gray-600">
                All workspaces are verified and reviewed by our community to ensure quality and reliability.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiUsers className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 mb-2">
                Trusted Community
              </h3>
              <p className="text-sm sm:text-base text-gray-600">
                Join thousands of professionals who trust Workbnb for their workspace needs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Workspaces */}
      <section className="py-12 sm:py-16 bg-gray-50 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              Featured Workspaces
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-gray-600 px-4">
              Discover some of our most popular and highly-rated workspaces
            </p>
          </div>

          {loading ? (
            <LoadingSpinner size="lg" className="py-12" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredWorkspaces.map((workspace) => (
                <Link
                  key={workspace._id}
                  to={`/workspaces/${workspace._id}`}
                  className="card-hover group"
                >
                  <div className="aspect-w-16 aspect-h-9 mb-4">
                    {workspace.images && workspace.images.length > 0 ? (
                      <img
                        src={workspace.images[0].url}
                        alt={workspace.title}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                        <span className="text-gray-400">No Image</span>
                      </div>
                    )}
                  </div>
                  
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                    {workspace.title}
                  </h3>
                  
                  <div className="flex items-center text-gray-600 mb-2">
                    <FiMapPin className="h-4 w-4 mr-1" />
                    <span className="text-sm sm:text-base">
                      {workspace.address.city}, {workspace.address.state}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <FiStar className="h-4 w-4 text-yellow-400 mr-1" />
                      <span className="text-sm sm:text-base font-medium">
                        {workspace.rating.average.toFixed(1)}
                      </span>
                      <span className="text-sm sm:text-base text-gray-500 ml-1">
                        ({workspace.rating.count})
                      </span>
                    </div>
                    <span className="text-sm sm:text-base font-medium text-primary-600">
                      ₹{workspace.pricing.hourly}/hour
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {workspace.amenities.slice(0, 3).map((amenity, index) => (
                      <div key={index} className="flex items-center text-xs sm:text-sm text-gray-600">
                        {getAmenityIcon(amenity.name)}
                        <span className="ml-1">{amenity.name}</span>
                      </div>
                    ))}
                    {workspace.amenities.length > 3 && (
                      <span className="text-xs sm:text-sm text-gray-500">
                        +{workspace.amenities.length - 3} more
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/workspaces"
              className="btn-primary inline-flex items-center space-x-2"
            >
              <span>View All Workspaces</span>
              <FiSearch className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 bg-primary-600 text-white w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4 px-4">
            Ready to List Your Workspace?
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-primary-100 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
            Join thousands of workspace providers who are earning extra income by listing their spaces on Workbnb.
          </p>
          <Link
            to="/register"
            className="bg-white text-primary-600 hover:bg-primary-50 font-medium py-3 px-6 sm:px-8 rounded-lg transition-colors duration-200 inline-flex items-center space-x-2"
          >
            <span>Get Started Today</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
