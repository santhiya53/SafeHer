import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { updateProfile } from '../services/database'

const Profile = () => {
  const { user, profile, refreshProfile } = useAuth()

  const [form,    setForm]    = useState({ full_name: '', phone: '' })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [success, setSuccess] = useState('')
  const [errors,  setErrors]  = useState({})

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone:     profile.phone     || '',
      })
    }
  }, [profile])

  const validate = () => {
    const errs = {}
    if (!form.full_name.trim()) errs.full_name = 'Full name is required'
    if (!form.phone.trim())     errs.phone     = 'Phone number is required'
    else if (!/^\+?[\d\s\-()]{7,15}$/.test(form.phone.trim()))
                                errs.phone     = 'Enter a valid phone number'
    return errs
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
    if (error)   setError('')
    if (success) setSuccess('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    const { error: updateErr } = await updateProfile(user.id, {
      full_name: form.full_name.trim(),
      phone:     form.phone.trim(),
    })

    if (updateErr) {
      setError('Failed to update profile. Please try again.')
    } else {
      await refreshProfile()
      setSuccess('Profile updated successfully! ✅')
      setTimeout(() => setSuccess(''), 4000)
    }

    setLoading(false)
  }

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.charAt(0).toUpperCase() || '?'

  return (
    <div className="page-container fade-in">
      <div className="max-w-lg mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4 shadow-lg">
            {initials}
          </div>
          <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
          <p className="text-gray-500 text-sm mt-1">{user?.email}</p>
        </div>

        {/* Form Card */}
        <div className="card">
          <h2 className="font-semibold text-gray-700 mb-5 text-lg">Edit Profile Information</h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 mb-4 text-sm">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-3 mb-4 text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email (read only) */}
            <div>
              <label className="label">Email Address</label>
              <input
                type="email"
                value={user?.email || ''}
                className="input-field bg-gray-50 cursor-not-allowed text-gray-400"
                disabled
                readOnly
              />
              <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
            </div>

            {/* Full Name */}
            <div>
              <label className="label">Full Name</label>
              <input
                type="text"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Your full name"
                className="input-field"
                disabled={loading}
              />
              {errors.full_name && <p className="error-text">{errors.full_name}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="label">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+1 555 123 4567"
                className="input-field"
                disabled={loading}
              />
              {errors.phone && <p className="error-text">{errors.phone}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving…
                </span>
              ) : '💾 Save Changes'}
            </button>
          </form>
        </div>

        {/* Account Info Card */}
        <div className="card mt-5">
          <h3 className="font-semibold text-gray-700 mb-4">Account Information</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-500">Member since</span>
              <span className="font-medium text-gray-700">
                {user?.created_at
                  ? new Date(user.created_at).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'long', day: 'numeric',
                    })
                  : '—'}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-500">Account status</span>
              <span className="badge-green">✅ Active</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-500">Data encryption</span>
              <span className="text-green-600 font-medium text-xs">🔒 Secured</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile