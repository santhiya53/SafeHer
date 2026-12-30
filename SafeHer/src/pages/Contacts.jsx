import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getContacts,
  addContact,
  updateContact,
  deleteContact,
} from '../services/database'
import ContactForm from '../components/ContactForm'

const MAX_CONTACTS = 5

const Contacts = () => {
  const { user } = useAuth()

  const [contacts,    setContacts]    = useState([])
  const [loading,     setLoading]     = useState(true)
  const [formLoading, setFormLoading] = useState(false)
  const [error,       setError]       = useState('')
  const [success,     setSuccess]     = useState('')
  const [showForm,    setShowForm]    = useState(false)
  const [editTarget,  setEditTarget]  = useState(null)   // contact being edited
  const [deleteId,    setDeleteId]    = useState(null)   // confirm delete

  useEffect(() => {
    if (!user?.id) return
    fetchContacts()
  }, [user])

  const fetchContacts = async () => {
    setLoading(true)
    setError('')
    const { data, error } = await getContacts(user.id)
    if (error) setError('Failed to load contacts.')
    else setContacts(data || [])
    setLoading(false)
  }

  const flash = (msg, type = 'success') => {
    if (type === 'success') { setSuccess(msg); setTimeout(() => setSuccess(''), 3000) }
    else                    { setError(msg);   setTimeout(() => setError(''),   4000) }
  }

  const handleAdd = async (form) => {
    if (contacts.length >= MAX_CONTACTS) {
      flash('Maximum 5 emergency contacts allowed.', 'error')
      return
    }
    setFormLoading(true)
    const { data, error } = await addContact(user.id, form)
    if (error) {
      flash('Failed to add contact. Please try again.', 'error')
    } else {
      setContacts((prev) => [...prev, data])
      setShowForm(false)
      flash('Contact added successfully! ✅')
    }
    setFormLoading(false)
  }

  const handleUpdate = async (form) => {
    if (!editTarget) return
    setFormLoading(true)
    const { data, error } = await updateContact(editTarget.id, user.id, form)
    if (error) {
      flash('Failed to update contact.', 'error')
    } else {
      setContacts((prev) => prev.map((c) => (c.id === editTarget.id ? data : c)))
      setEditTarget(null)
      flash('Contact updated! ✅')
    }
    setFormLoading(false)
  }

  const handleDelete = async (id) => {
    const { error } = await deleteContact(id, user.id)
    if (error) {
      flash('Failed to delete contact.', 'error')
    } else {
      setContacts((prev) => prev.filter((c) => c.id !== id))
      flash('Contact deleted.')
    }
    setDeleteId(null)
  }

  const startEdit = (contact) => {
    setEditTarget(contact)
    setShowForm(false)
  }

  const cancelForm = () => {
    setShowForm(false)
    setEditTarget(null)
  }

  return (
    <div className="page-container fade-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">📞 Emergency Contacts</h1>
          <p className="text-gray-500 text-sm mt-1">
            {contacts.length}/{MAX_CONTACTS} contacts · These people will be notified during emergencies
          </p>
        </div>
        {!showForm && !editTarget && contacts.length < MAX_CONTACTS && (
          <button onClick={() => setShowForm(true)} className="btn-primary">
            + Add Contact
          </button>
        )}
      </div>

      {/* Feedback */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 mb-4 text-sm">
          ⚠️ {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-600 rounded-lg px-4 py-3 mb-4 text-sm">
          {success}
        </div>
      )}

      {/* Add Form */}
      {showForm && (
        <div className="card mb-6 border-2 border-pink-100 fade-in">
          <h3 className="font-semibold text-gray-700 mb-4">➕ New Contact</h3>
          <ContactForm
            onSubmit={handleAdd}
            onCancel={cancelForm}
            loading={formLoading}
          />
        </div>
      )}

      {/* Edit Form */}
      {editTarget && (
        <div className="card mb-6 border-2 border-blue-100 fade-in">
          <h3 className="font-semibold text-gray-700 mb-4">✏️ Edit Contact</h3>
          <ContactForm
            onSubmit={handleUpdate}
            onCancel={cancelForm}
            initialData={editTarget}
            loading={formLoading}
          />
        </div>
      )}

      {/* Contact List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="spinner" />
        </div>
      ) : contacts.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-5xl mb-4">📭</p>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Contacts Yet</h3>
          <p className="text-gray-400 text-sm mb-5">
            Add up to 5 emergency contacts who can be reached during unsafe situations.
          </p>
          {!showForm && (
            <button onClick={() => setShowForm(true)} className="btn-primary">
              + Add Your First Contact
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {contacts.map((contact, idx) => (
            <div key={contact.id} className="card flex items-center gap-4 fade-in">

              {/* Avatar */}
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-white font-bold text-lg shrink-0">
                {contact.name?.charAt(0).toUpperCase()}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-gray-800">{contact.name}</p>
                  <span className="text-xs bg-pink-50 text-pink-600 px-2 py-0.5 rounded-full">
                    {contact.relationship}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">📞 {contact.phone}</p>
              </div>

              {/* Actions */}
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => startEdit(contact)}
                  className="btn-secondary text-xs py-1.5 px-3"
                >
                  ✏️ Edit
                </button>
                {deleteId === contact.id ? (
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleDelete(contact.id)}
                      className="btn-danger text-xs py-1.5 px-3"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => setDeleteId(null)}
                      className="btn-secondary text-xs py-1.5 px-3"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteId(contact.id)}
                    className="btn-danger text-xs py-1.5 px-3"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Max notice */}
      {contacts.length >= MAX_CONTACTS && (
        <div className="mt-4 text-center text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
          ⚠️ Maximum of {MAX_CONTACTS} emergency contacts reached. Delete one to add another.
        </div>
      )}
    </div>
  )
}

export default Contacts