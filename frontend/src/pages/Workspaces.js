import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiMapPin, FiUsers, FiWifi, FiCoffee, FiStar, FiFilter } from 'react-icons/fi';
import LoadingSpinner from '../components/Common/LoadingSpinner';

const Workspaces = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    location: searchParams.get('location') || '',
    category: searchParams.get('category') || '',
    capacity: searchParams.get('capacity') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    amenities: searchParams.get('amenities') || '',
    sort: searchParams.get('sort') || 'newest'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchWorkspaces();
  }, [searchParams]);

  const fetchWorkspaces = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          params.append(key, filters[key]);
        }
      });
      
      params.append('page', pagination.page);
      params.append('limit', pagination.limit);

      const response = await axios.get(`/workspaces/search?${params.toString()}`);
      setWorkspaces(response.data.workspaces);
      setPagination({
        page: response.data.page,
        limit: response.data.limit,
        total: response.data.total,
        pages: response.data.pages
      });
    } catch (error) {
      console.error('Error fetching workspaces:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    // Update URL params
    const params = new URLSearchParams();
    Object.keys(newFilters).forEach(filterKey => {
      if (newFilters[filterKey]) {
        params.append(filterKey, newFilters[filterKey]);
      }
    });
    setSearchParams(params);
  };

  const clearFilters = () => {
    const emptyFilters = {
      location: '',
      category: '',
      capacity: '',
      minPrice: '',
      maxPrice: '',
      amenities: '',
      sort: 'newest'
    };
    setFilters(emptyFilters);
    setSearchParams({});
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

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50 w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 w-full">
        {/* Header */}
        <div className="mb-4 sm:mb-6 lg:mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">Find Your Perfect Workspace</h1>
          
          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div className="flex-1 relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by location, workspace name..."
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn-outline flex items-center space-x-2"
            >
              <FiFilter className="h-4 w-4" />
              <span>Filters</span>
            </button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="input-field"
                  >
                    <option value="">All Categories</option>
                    <option value="co-working">Co-working</option>
                    <option value="meeting-room">Meeting Room</option>
                    <option value="private-office">Private Office</option>
                    <option value="event-space">Event Space</option>
                    <option value="hot-desk">Hot Desk</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                    Capacity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={filters.capacity}
                    onChange={(e) => handleFilterChange('capacity', e.target.value)}
                    placeholder="Min capacity"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                    Price Range
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      min="0"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                      placeholder="Min"
                      className="input-field"
                    />
                    <input
                      type="number"
                      min="0"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                      placeholder="Max"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={filters.sort}
                    onChange={(e) => handleFilterChange('sort', e.target.value)}
                    className="input-field"
                  >
                    <option value="newest">Newest First</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end mt-4">
                <button
                  onClick={clearFilters}
                  className="btn-secondary"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}

          {/* Results Summary */}
          <div className="flex items-center justify-between">
            <p className="text-sm sm:text-base text-gray-600">
              {loading ? 'Loading...' : `${pagination.total} workspaces found`}
            </p>
            {!loading && workspaces.length > 0 && (
              <p className="text-sm sm:text-base text-gray-500">
                Page {pagination.page} of {pagination.pages}
              </p>
            )}
          </div>
        </div>

        {/* Workspaces Grid */}
        {loading ? (
          <LoadingSpinner size="lg" className="py-12" />
        ) : workspaces.length === 0 ? (
          <div className="text-center py-8 sm:py-12">
            <FiSearch className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No workspaces found</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-4 px-4">
              Try adjusting your search criteria or filters
            </p>
            <button
              onClick={clearFilters}
              className="btn-primary"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
              {workspaces.map((workspace) => (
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
                  
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                      {workspace.title}
                    </h3>
                    <span className="text-sm sm:text-base font-medium text-primary-600">
                      ₹{workspace.pricing.hourly}/hour
                    </span>
                  </div>
                  
                  <div className="flex items-center text-gray-600 mb-2">
                    <FiMapPin className="h-4 w-4 mr-1" />
                    <span className="text-sm sm:text-base">
                      {workspace.address.city}, {workspace.address.state}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-gray-600 mb-3">
                    <FiUsers className="h-4 w-4 mr-1" />
                    <span className="text-sm sm:text-base">Capacity: {workspace.capacity}</span>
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
                    <span className="text-xs sm:text-sm text-gray-500 capitalize">
                      {workspace.category}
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

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center">
                <nav className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="px-3 py-2 text-sm sm:text-base font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-2 text-sm sm:text-base font-medium rounded-md ${
                          pagination.page === pageNum
                            ? 'bg-primary-600 text-white'
                            : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
                    className="px-3 py-2 text-sm sm:text-base font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </nav>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Workspaces;
