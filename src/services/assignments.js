import { supabase } from './supabase'

export const assignmentsService = {
  async getAll(userId) {
    const { data, error } = await supabase
      .from('assignments')
      .select(`
        *,
        subtasks(*)
      `)
      .eq('user_id', userId)
      .order('deadline', { ascending: true })

    if (error) throw error
    return data
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('assignments')
      .select(`
        *,
        subtasks(*)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  async create(assignment) {
    const { data, error } = await supabase
      .from('assignments')
      .insert(assignment)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('assignments')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id) {
    const { error } = await supabase
      .from('assignments')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  async getStats(userId) {
    const { data, error } = await supabase
      .from('assignments')
      .select('status, priority')
      .eq('user_id', userId)

    if (error) throw error

    const stats = {
      total: data.length,
      notStarted: data.filter(a => a.status === 'not-started').length,
      inProgress: data.filter(a => a.status === 'in-progress').length,
      completed: data.filter(a => a.status === 'completed').length,
      highPriority: data.filter(a => a.priority === 'high').length,
      mediumPriority: data.filter(a => a.priority === 'medium').length,
      lowPriority: data.filter(a => a.priority === 'low').length
    }

    return stats
  }
}
