import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiMapPin, FiUsers, FiClock, FiCalendar, FiCheck, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import PaymentModal from '../components/Payment/PaymentModal';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';

const Booking = () => {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [workspace, setWorkspace] = useState(null);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    startTime: '09:00',
    endTime: '17:00',
    guests: 1,
    specialRequests: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchWorkspace();
  }, [workspaceId]);

  const fetchWorkspace = async () => {
    try {
      const response = await axios.get(`/workspaces/${workspaceId}`);
      setWorkspace(response.data.workspace);
    } catch (error) {
      toast.error('Failed to load workspace details');
      navigate('/workspaces');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    } else if (new Date(formData.startDate) < new Date().setHours(0, 0, 0, 0)) {
      newErrors.startDate = 'Start date cannot be in the past';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    } else if (new Date(formData.endDate) < new Date(formData.startDate)) {
      newErrors.endDate = 'End date cannot be before start date';
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    }

    if (!formData.endTime) {
      newErrors.endTime = 'End time is required';
    } else if (formData.startTime && formData.endTime && formData.startTime >= formData.endTime) {
      newErrors.endTime = 'End time must be after start time';
    }

    if (!formData.guests || formData.guests < 1) {
      newErrors.guests = 'At least 1 guest is required';
    } else if (workspace && formData.guests > workspace.capacity) {
      newErrors.guests = `Maximum ${workspace.capacity} guests allowed`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculatePricing = () => {
    if (!workspace) return { basePrice: 0, totalAmount: 0 };

    const startDateTime = new Date(`${formData.startDate}T${formData.startTime}`);
    const endDateTime = new Date(`${formData.endDate}T${formData.endTime}`);
    const durationInHours = Math.ceil((endDateTime - startDateTime) / (1000 * 60 * 60));

    let basePrice;
    if (durationInHours <= 8) {
      basePrice = workspace.pricing.hourly * durationInHours;
    } else if (durationInHours <= 24) {
      basePrice = workspace.pricing.daily;
    } else {
      const days = Math.ceil(durationInHours / 24);
      basePrice = workspace.pricing.daily * days;
    }

    const taxes = basePrice * 0.18; // 18% GST
    const serviceFee = basePrice * 0.05; // 5% service fee
    const totalAmount = basePrice + taxes + serviceFee;

    return { basePrice, taxes, serviceFee, totalAmount };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await axios.post('/bookings', {
        workspace: workspaceId,
        ...formData,
        payment: {
          method: 'card'
        }
      });

      setBooking(response.data.booking);
      setShowPaymentModal(true);
      toast.success('Booking created successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create booking');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    navigate('/my-bookings');
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-screen" />;
  }

  if (!workspace) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <FiAlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Workspace Not Found</h2>
          <p className="text-gray-600 mb-4">The workspace you're looking for doesn't exist or has been removed.</p>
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

  const pricing = calculatePricing();

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-6 lg:py-8 w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Workspace Details */}
          <div className="lg:col-span-2 order-2 lg:order-1">
            <div className="card">
              <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 mb-4">
                <button
                  onClick={() => navigate(-1)}
                  className="text-gray-400 hover:text-gray-600 text-sm sm:text-base self-start"
                >
                  ← Back
                </button>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">{workspace.title}</h1>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <FiMapPin className="h-5 w-5 text-gray-400" />
                    <span className="text-sm sm:text-base text-gray-600">
                      {workspace.address.city}, {workspace.address.state}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FiUsers className="h-5 w-5 text-gray-400" />
                    <span className="text-sm sm:text-base text-gray-600">Capacity: {workspace.capacity} people</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm sm:text-base font-medium text-gray-700">Category:</span>
                    <span className="text-sm sm:text-base text-gray-600 capitalize">{workspace.category}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm sm:text-base font-medium text-gray-700">Rating:</span>
                    <span className="text-sm sm:text-base text-gray-600">
                      ⭐ {workspace.rating.average.toFixed(1)} ({workspace.rating.count} reviews)
                    </span>
                  </div>
                </div>
              </div>

              {workspace.images && workspace.images.length > 0 && (
                <div className="mb-4 sm:mb-6">
                  <img
                    src={workspace.images[0].url}
                    alt={workspace.title}
                    className="w-full h-48 sm:h-64 object-cover rounded-lg"
                  />
                </div>
              )}

              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">{workspace.description}</p>

                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Amenities</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-6">
                  {workspace.amenities.map((amenity, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <FiCheck className="h-4 w-4 text-green-500" />
                      <span className="text-sm sm:text-base text-gray-600">{amenity.name}</span>
                    </div>
                  ))}
                </div>

                {workspace.rules && workspace.rules.length > 0 && (
                  <>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Rules</h3>
                    <ul className="list-disc list-inside space-y-1 text-gray-600 mb-6">
                      {workspace.rules.map((rule, index) => (
                        <li key={index} className="text-sm sm:text-base">{rule}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="lg:col-span-1 order-1 lg:order-2">
            <div className="card lg:sticky lg:top-8">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 mb-4 sm:mb-6">Book This Workspace</h2>

              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                      Start Date
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]}
                      className={`input-field ${errors.startDate ? 'border-red-500' : ''}`}
                      required
                    />
                    {errors.startDate && (
                      <p className="mt-1 text-sm text-red-600">{errors.startDate}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                      End Date
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      min={formData.startDate || new Date().toISOString().split('T')[0]}
                      className={`input-field ${errors.endDate ? 'border-red-500' : ''}`}
                      required
                    />
                    {errors.endDate && (
                      <p className="mt-1 text-sm text-red-600">{errors.endDate}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                      Start Time
                    </label>
                    <input
                      type="time"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleInputChange}
                      className={`input-field ${errors.startTime ? 'border-red-500' : ''}`}
                      required
                    />
                    {errors.startTime && (
                      <p className="mt-1 text-sm text-red-600">{errors.startTime}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                      End Time
                    </label>
                    <input
                      type="time"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleInputChange}
                      className={`input-field ${errors.endTime ? 'border-red-500' : ''}`}
                      required
                    />
                    {errors.endTime && (
                      <p className="mt-1 text-sm text-red-600">{errors.endTime}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-base lg:text-lg font-medium text-gray-700 mb-2">
                    Number of Guests
                  </label>
                  <input
                    type="number"
                    name="guests"
                    value={formData.guests}
                    onChange={handleInputChange}
                    min="1"
                    max={workspace.capacity}
                    className={`input-field ${errors.guests ? 'border-red-500' : ''}`}
                    required
                  />
                  {errors.guests && (
                    <p className="mt-1 text-sm text-red-600">{errors.guests}</p>
                  )}
                </div>

                <div>
                  <label className="block text-base lg:text-lg font-medium text-gray-700 mb-2">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    name="specialRequests"
                    value={formData.specialRequests}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Any special requirements or requests..."
                    className="input-field"
                  />
                </div>

                {/* Pricing Breakdown */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm sm:text-base">
                    <span>Base Price:</span>
                    <span>₹{pricing.basePrice}</span>
                  </div>
                  <div className="flex justify-between text-sm sm:text-base">
                    <span>Taxes (18%):</span>
                    <span>₹{pricing.taxes}</span>
                  </div>
                  <div className="flex justify-between text-sm sm:text-base">
                    <span>Service Fee:</span>
                    <span>₹{pricing.serviceFee}</span>
                  </div>
                  <div className="flex justify-between font-medium text-lg sm:text-xl border-t border-gray-200 pt-2">
                    <span>Total:</span>
                    <span>₹{pricing.totalAmount}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !user}
                  className="w-full btn-primary flex items-center justify-center space-x-2"
                >
                  {submitting ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <>
                      <FiCalendar className="h-5 w-5" />
                      <span>Book Now</span>
                    </>
                  )}
                </button>

                {!user && (
                  <p className="text-sm sm:text-base text-center text-gray-600">
                    Please <a href="/login" className="text-primary-600 hover:underline">sign in</a> to book this workspace.
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && booking && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          booking={booking}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};

export default Booking;
