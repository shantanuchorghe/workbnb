import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { FiBriefcase, FiCalendar, FiUsers, FiDollarSign, FiTrendingUp, FiStar, FiSearch } from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-6 lg:py-8 w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Header */}
        <div className="mb-4 sm:mb-6 lg:mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
            {getGreeting()}, {user.name}! 👋
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-2">
            Welcome to your Workbnb dashboard
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-lg">
                <FiBriefcase className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Bookings</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">12</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <FiCalendar className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-xs sm:text-sm font-medium text-gray-600">Upcoming</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">3</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FiDollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Spent</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">₹24,600</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <FiStar className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-xs sm:text-sm font-medium text-gray-600">Reviews Given</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">8</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Recent Bookings */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-2">
                <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900">Recent Bookings</h2>
                <Link
                  to="/my-bookings"
                  className="text-primary-600 hover:text-primary-700 font-medium text-sm sm:text-base"
                >
                  View All
                </Link>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                      <FiBriefcase className="h-6 w-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-medium text-gray-900">Modern Co-working Space</h3>
                      <p className="text-xs sm:text-sm text-gray-600">Jan 15, 2024 • 9:00 AM - 5:00 PM</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm sm:text-base font-medium text-gray-900">₹2,460</p>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs sm:text-sm font-medium bg-green-100 text-green-800">
                      Completed
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FiUsers className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-medium text-gray-900">Executive Meeting Room</h3>
                      <p className="text-xs sm:text-sm text-gray-600">Jan 20, 2024 • 2:00 PM - 4:00 PM</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm sm:text-base font-medium text-gray-900">₹1,230</p>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs sm:text-sm font-medium bg-blue-100 text-blue-800">
                      Confirmed
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
              
              <div className="space-y-4">
                <Link
                  to="/workspaces"
                  className="flex items-center p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
                >
                  <div className="p-2 bg-primary-100 rounded-lg mr-4">
                    <FiSearch className="h-5 w-5 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-medium text-gray-900">Find Workspaces</h3>
                    <p className="text-xs sm:text-sm text-gray-600">Browse available workspaces</p>
                  </div>
                </Link>

                <Link
                  to="/my-bookings"
                  className="flex items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                >
                  <div className="p-2 bg-green-100 rounded-lg mr-4">
                    <FiCalendar className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-medium text-gray-900">My Bookings</h3>
                    <p className="text-xs sm:text-sm text-gray-600">Manage your bookings</p>
                  </div>
                </Link>

                {user.role === 'provider' && (
                  <Link
                    to="/my-workspaces"
                    className="flex items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <div className="p-2 bg-blue-100 rounded-lg mr-4">
                      <FiBriefcase className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-medium text-gray-900">My Workspaces</h3>
                      <p className="text-xs sm:text-sm text-gray-600">Manage your listings</p>
                    </div>
                  </Link>
                )}

                <Link
                  to="/profile"
                  className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="p-2 bg-gray-100 rounded-lg mr-4">
                    <FiUsers className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-medium text-gray-900">Profile Settings</h3>
                    <p className="text-xs sm:text-sm text-gray-600">Update your profile</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="mt-4 sm:mt-6 lg:mt-8">
          <div className="card">
            <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 mb-4 sm:mb-6">Recommended for You</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="w-full h-32 bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
                  <span className="text-gray-400">Workspace Image</span>
                </div>
                <h3 className="text-sm sm:text-base font-medium text-gray-900 mb-2">Creative Co-working Space</h3>
                <p className="text-xs sm:text-sm text-gray-600 mb-3">Perfect for creative professionals</p>
                <div className="flex items-center justify-between">
                  <span className="text-base sm:text-lg font-bold text-primary-600">₹250/hour</span>
                  <FiStar className="h-4 w-4 text-yellow-400" />
                  <span className="text-xs sm:text-sm text-gray-600">4.8 (24)</span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="w-full h-32 bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
                  <span className="text-gray-400">Workspace Image</span>
                </div>
                <h3 className="text-sm sm:text-base font-medium text-gray-900 mb-2">Premium Meeting Room</h3>
                <p className="text-xs sm:text-sm text-gray-600 mb-3">Executive meeting space</p>
                <div className="flex items-center justify-between">
                  <span className="text-base sm:text-lg font-bold text-primary-600">₹500/hour</span>
                  <FiStar className="h-4 w-4 text-yellow-400" />
                  <span className="text-xs sm:text-sm text-gray-600">4.6 (18)</span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="w-full h-32 bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
                  <span className="text-gray-400">Workspace Image</span>
                </div>
                <h3 className="text-sm sm:text-base font-medium text-gray-900 mb-2">Private Office Suite</h3>
                <p className="text-xs sm:text-sm text-gray-600 mb-3">Dedicated private office</p>
                <div className="flex items-center justify-between">
                  <span className="text-base sm:text-lg font-bold text-primary-600">₹400/hour</span>
                  <FiStar className="h-4 w-4 text-yellow-400" />
                  <span className="text-xs sm:text-sm text-gray-600">4.7 (15)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
