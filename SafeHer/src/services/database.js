import { supabase } from './supabase'

// ─── PROFILES ───────────────────────────────────────────────

export const getProfile = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export const updateProfile = async (userId, updates) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

// ─── CONTACTS ───────────────────────────────────────────────

export const getContacts = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export const addContact = async (userId, contact) => {
  try {
    const { data, error } = await supabase
      .from('contacts')
      .insert([
        {
          user_id: userId,
          name: contact.name,
          phone: contact.phone,
          relationship: contact.relationship,
        },
      ])
      .select()
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export const updateContact = async (contactId, userId, updates) => {
  try {
    const { data, error } = await supabase
      .from('contacts')
      .update({
        name: updates.name,
        phone: updates.phone,
        relationship: updates.relationship,
        updated_at: new Date().toISOString(),
      })
      .eq('id', contactId)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export const deleteContact = async (contactId, userId) => {
  try {
    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', contactId)
      .eq('user_id', userId)

    if (error) throw error
    return { error: null }
  } catch (error) {
    return { error }
  }
}

// ─── JOURNEYS ───────────────────────────────────────────────

export const getJourneys = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('journeys')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export const getRecentJourneys = async (userId, limit = 5) => {
  try {
    const { data, error } = await supabase
      .from('journeys')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export const saveJourney = async (userId, journey) => {
  try {
    const { data, error } = await supabase
      .from('journeys')
      .insert([
        {
          user_id: userId,
          origin: journey.origin,
          destination: journey.destination,
          distance_km: journey.distance_km,
          estimated_time_min: journey.estimated_time_min,
          risk_score: journey.risk_score,
          risk_level: journey.risk_level,
          start_lat: journey.start_lat,
          start_lng: journey.start_lng,
          end_lat: journey.end_lat,
          end_lng: journey.end_lng,
          completed_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export const deleteJourney = async (journeyId, userId) => {
  try {
    const { error } = await supabase
      .from('journeys')
      .delete()
      .eq('id', journeyId)
      .eq('user_id', userId)

    if (error) throw error
    return { error: null }
  } catch (error) {
    return { error }
  }
}