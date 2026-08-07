import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useComplaintStore } from '../store/complaintStore.js'
import { useAuthStore } from '../store/authStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import { classifyComplaint, routeComplaint } from '../engine/index.js'
import Icon from '../components/Icon.jsx'

const CATEGORIES = [
  { id: 'water', icon: 'water', label: 'Water Supply', labelTE: 'నీటి సరఫరా', labelHI: 'जल आपूर्ति' },
  { id: 'sewage', icon: 'sewage', label: 'Sewage & Drainage', labelTE: 'మురుగు & నీరుపారుదల', labelHI: 'सीवेज और नाली' },
  { id: 'roads', icon: 'roads', label: 'Roads & Infrastructure', labelTE: 'రోడ్లు & మౌలిక సదుపాయాలు', labelHI: 'सड़कें और बुनियादी ढांचा' },
  { id: 'electricity', icon: 'electricity', label: 'Electricity', labelTE: 'విద్యుత్', labelHI: 'बिजली' },
  { id: 'garbage', icon: 'garbage', label: 'Garbage Collection', labelTE: 'చెత్త సేకరణ', labelHI: 'कचरा संग्रहण' },
  { id: 'health', icon: 'health', label: 'Health & Sanitation', labelTE: 'ఆరోగ్యం & పరిశుభ్రత', labelHI: 'स्वास्थ्य और स्वच्छता' },
]

const STEPS = ['Category', 'Description', 'Location', 'Review']

export default function ComplaintIntake() {
  const navigate = useNavigate()
  const { addComplaint, queueOffline, zones } = useComplaintStore()
  const { user } = useAuthStore()
  const { t, lang } = useI18nStore()
  
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    category: '',
    description: '',
    address: '',
    ward: '',
    lat: null,
    lng: null,
    consent: false,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1)
    } else {
      handleSubmit()
    }
  }

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1)
    } else {
      navigate('/home')
    }
  }

  const canProceed = () => {
    if (step === 0) return form.category !== ''
    if (step === 1) return form.description.length >= 10
    if (step === 2) return form.address !== '' || (form.lat && form.lng)
    if (step === 3) return form.consent
    return false
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)

    try {
      // AI classification
      const classification = classifyComplaint(form.description, lang)
      const routing = routeComplaint(classification.category, classification.priority, zones)

      const complaint = {
        id: `c-${Date.now()}`,
        ticket_no: `GS-${String(Date.now()).slice(-4)}`,
        category: classification.category,
        sub_category: classification.subCategory,
        priority: classification.priority,
        confidence: classification.confidence,
        description: form.description,
        address: form.address || 'Location not specified',
        ward: form.ward || routing.zone?.name || 'Unknown Ward',
        zone_id: routing.zone?.id || 'zone1',
        lat: form.lat,
        lng: form.lng,
        status: 'submitted',
        channel: 'web',
        created_at: Date.now(),
        updated_at: Date.now(),
        reporter_id: user?.id || 'anonymous',
        assigned_dept: routing.department,
        dept_id: routing.deptId,
        _needsHumanReview: classification.confidence < 0.7,
      }

      // Check if online
      if (navigator.onLine) {
        addComplaint(complaint)
      } else {
        queueOffline(complaint)
      }

      // Navigate to status
      navigate(`/status/${complaint.ticket_no}`, { 
        state: { showConfirmation: true } 
      })
    } catch (error) {
      console.error('Submit error:', error)
      alert('Failed to submit complaint. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm({
          ...form,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          address: form.address || `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`,
        })
      },
      (error) => {
        console.error('Geolocation error:', error)
        alert('Unable to get your location. Please enter address manually.')
      }
    )
  }

  return (
    <div className="min-h-screen bg-gov-gray-50">
      {/* Header */}
      <header className="gov-header sticky top-0 z-10">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center hover:bg-opacity-30 transition-colors"
              aria-label="Go back"
            >
              <Icon name="back" size={20} className="text-white" />
            </button>
            <div>
              <h1 className="gov-header-title">File Complaint</h1>
              <p className="gov-header-subtitle">Step {step + 1} of {STEPS.length}</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 flex gap-2">
            {STEPS.map((_, idx) => (
              <div
                key={idx}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  idx <= step ? 'bg-white' : 'bg-white bg-opacity-30'
                }`}
              />
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6 max-w-2xl mx-auto">
        {/* Step 0: Category */}
        {step === 0 && (
          <div className="space-y-4 animate-fade-in">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gov-gray-900 mb-2">
                Select Complaint Category
              </h2>
              <p className="text-sm text-gov-gray-600">
                Choose the type of issue you want to report
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {CATEGORIES.map(cat => {
                const label = lang === 'te' ? cat.labelTE : lang === 'hi' ? cat.labelHI : cat.label
                return (
                  <button
                    key={cat.id}
                    onClick={() => setForm({ ...form, category: cat.id })}
                    className={`gov-card p-4 text-left hover:shadow-gov-md transition-all ${
                      form.category === cat.id ? 'border-2 border-gov-primary-500 bg-gov-primary-50' : 'border-2 border-transparent'
                    }`}
                  >
                    <div className="flex flex-col items-center text-center gap-2">
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        form.category === cat.id ? 'bg-gov-primary-100' : 'bg-gov-gray-100'
                      }`}>
                        <Icon 
                          name={cat.icon} 
                          size={28} 
                          className={form.category === cat.id ? 'text-gov-primary-600' : 'text-gov-gray-600'}
                        />
                      </div>
                      <span className="text-sm font-semibold text-gov-gray-900">
                        {label}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Step 1: Description */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gov-gray-900 mb-2">
                Describe the Issue
              </h2>
              <p className="text-sm text-gov-gray-600">
                Provide details about the problem (minimum 10 characters)
              </p>
            </div>

            <div className="gov-card p-4">
              <label className="form-label" htmlFor="description">
                Description *
              </label>
              <textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="form-textarea"
                rows={6}
                placeholder="Example: Water leakage from main pipeline causing flooding on the road..."
                required
              />
              <p className="text-xs text-gov-gray-500 mt-2">
                {form.description.length} / 500 characters
              </p>
            </div>

            <div className="alert-info">
              <Icon name="info" size={20} className="text-blue-600 flex-shrink-0" />
              <div className="text-xs text-blue-800">
                <strong>AI Classification:</strong> Your complaint will be automatically categorized and routed to the appropriate department based on your description.
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Location */}
        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gov-gray-900 mb-2">
                Location Information
              </h2>
              <p className="text-sm text-gov-gray-600">
                Help us locate the issue accurately
              </p>
            </div>

            <div className="gov-card p-4 space-y-4">
              <div>
                <label className="form-label" htmlFor="address">
                  Address / Landmark *
                </label>
                <input
                  id="address"
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="form-input"
                  placeholder="Enter street address or nearby landmark"
                  required
                />
              </div>

              <div>
                <label className="form-label" htmlFor="ward">
                  Ward / Zone (Optional)
                </label>
                <select
                  id="ward"
                  value={form.ward}
                  onChange={(e) => setForm({ ...form, ward: e.target.value })}
                  className="form-select"
                >
                  <option value="">Select Ward</option>
                  {zones.map(zone => (
                    <option key={zone.id} value={zone.name}>{zone.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={getLocation}
                className="btn-gov-secondary w-full"
              >
                <Icon name="location" size={20} />
                Use Current Location
              </button>

              {form.lat && form.lng && (
                <div className="text-xs text-green-700 bg-green-50 p-3 rounded-lg flex items-center gap-2">
                  <Icon name="check" size={16} />
                  <span>Location captured: {form.lat.toFixed(4)}, {form.lng.toFixed(4)}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Review & Submit */}
        {step === 3 && (
          <div className="space-y-4 animate-fade-in">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gov-gray-900 mb-2">
                Review & Submit
              </h2>
              <p className="text-sm text-gov-gray-600">
                Confirm your complaint details before submission
              </p>
            </div>

            <div className="gov-card p-4 space-y-4">
              <div>
                <div className="text-xs font-semibold text-gov-gray-500 mb-1">Category</div>
                <div className="flex items-center gap-2">
                  <Icon name={CATEGORIES.find(c => c.id === form.category)?.icon || 'document'} size={20} className="text-gov-primary-600" />
                  <span className="font-semibold text-gov-gray-900">
                    {CATEGORIES.find(c => c.id === form.category)?.label}
                  </span>
                </div>
              </div>

              <div className="divider"></div>

              <div>
                <div className="text-xs font-semibold text-gov-gray-500 mb-1">Description</div>
                <p className="text-sm text-gov-gray-900">{form.description}</p>
              </div>

              <div className="divider"></div>

              <div>
                <div className="text-xs font-semibold text-gov-gray-500 mb-1">Location</div>
                <div className="flex items-start gap-2">
                  <Icon name="location" size={16} className="text-gov-gray-600 mt-0.5" />
                  <div className="text-sm text-gov-gray-900">
                    <p>{form.address}</p>
                    {form.ward && <p className="text-xs text-gov-gray-600 mt-1">Ward: {form.ward}</p>}
                  </div>
                </div>
              </div>
            </div>

            {/* Consent */}
            <div className="gov-card p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                  className="form-checkbox mt-0.5"
                />
                <div className="text-sm">
                  <p className="font-medium text-gov-gray-900">
                    I consent to submit this complaint
                  </p>
                  <p className="text-xs text-gov-gray-600 mt-1">
                    I confirm that the information provided is accurate. My identity will remain anonymous to operators.
                  </p>
                </div>
              </label>
            </div>

            <div className="alert-info">
              <Icon name="shield" size={20} className="text-blue-600 flex-shrink-0" />
              <div className="text-xs text-blue-800">
                <strong>Privacy Protected:</strong> Your name, phone number, and email will never be shared with operators. Only your complaint details and coarsened location will be visible.
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gov-gray-200 shadow-gov-lg p-4 z-10">
        <div className="max-w-2xl mx-auto flex gap-3">
          <button
            onClick={handleBack}
            className="btn-gov-secondary flex-shrink-0"
            disabled={isSubmitting}
          >
            <Icon name="back" size={20} />
            Back
          </button>
          <button
            onClick={handleNext}
            disabled={!canProceed() || isSubmitting}
            className="btn-gov-primary flex-1"
          >
            {isSubmitting ? (
              <>
                <div className="spinner"></div>
                Submitting...
              </>
            ) : step === STEPS.length - 1 ? (
              <>
                <Icon name="send" size={20} />
                Submit Complaint
              </>
            ) : (
              <>
                Next
                <Icon name="forward" size={20} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
