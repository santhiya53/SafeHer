import { useState, useEffect } from 'react'

const RELATIONSHIPS = [
  'Mother',
  'Father',
  'Sister',
  'Brother',
  'Friend',
  'Partner',
  'Colleague',
  'Neighbour',
  'Other',
]

const defaultForm = { name: '', phone: '', relationship: '' }

const ContactForm = ({ onSubmit, onCancel, initialData = null, loading = false }) => {
  const [form,   setForm]   = useState(defaultForm)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initialData) {
      setForm({
        name:         initialData.name         || '',
        phone:        initialData.phone        || '',
        relationship: initialData.relationship || '',
      })
    } else {
      setForm(defaultForm)
    }
  }, [initialData])

  const validate = () => {
    const errs = {}
    if (!form.name.trim())         errs.name         = 'Name is required'
    if (!form.phone.trim())        errs.phone        = 'Phone is required'
    else if (!/^\+?[\d\s\-()]{7,15}$/.test(form.phone.trim()))
                                   errs.phone        = 'Enter a valid phone number'
    if (!form.relationship)        errs.relationship = 'Relationship is required'
    return errs
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      {/* Name */}
      <div>
        <label className="label">Full Name</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="e.g. Jane Doe"
          className="input-field"
          disabled={loading}
        />
        {errors.name && <p className="error-text">{errors.name}</p>}
      </div>

      {/* Phone */}
      <div>
        <label className="label">Phone Number</label>
        <input
          type="tel"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="e.g. +1 555 123 4567"
          className="input-field"
          disabled={loading}
        />
        {errors.phone && <p className="error-text">{errors.phone}</p>}
      </div>

      {/* Relationship */}
      <div>
        <label className="label">Relationship</label>
        <select
          name="relationship"
          value={form.relationship}
          onChange={handleChange}
          className="input-field"
          disabled={loading}
        >
          <option value="">Select relationship…</option>
          {RELATIONSHIPS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        {errors.relationship && <p className="error-text">{errors.relationship}</p>}
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary flex-1"
        >
          {loading ? 'Saving…' : initialData ? 'Update Contact' : 'Add Contact'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="btn-secondary flex-1"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

export default ContactForm