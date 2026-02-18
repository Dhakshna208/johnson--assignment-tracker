import { supabase } from './supabase'

export const subtasksService = {
  async getByAssignmentId(assignmentId) {
    const { data, error } = await supabase
      .from('subtasks')
      .select('*')
      .eq('assignment_id', assignmentId)
      .order('created_at', { ascending: true })

    if (error) throw error
    return data
  },

  async create(subtask) {
    const { data, error } = await supabase
      .from('subtasks')
      .insert(subtask)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('subtasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id) {
    const { error } = await supabase
      .from('subtasks')
      .delete()
      .eq('id', id)

    if (error) throw error
  }
}
