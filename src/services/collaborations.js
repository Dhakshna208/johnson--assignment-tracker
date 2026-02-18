import { supabase } from './supabase'

export const collaborationsService = {
    // Invite a user by email to an assignment
    async invite(assignmentId, ownerId, email, role = 'editor') {
        // Check if already invited
        const { data: existing } = await supabase
            .from('collaborators')
            .select('id, status')
            .eq('assignment_id', assignmentId)
            .eq('collaborator_email', email)
            .maybeSingle()

        if (existing) {
            if (existing.status === 'declined') {
                // Re-invite if previously declined
                const { data, error } = await supabase
                    .from('collaborators')
                    .update({ status: 'pending', role })
                    .eq('id', existing.id)
                    .select()
                    .single()
                if (error) throw error
                return data
            }
            throw new Error('This user has already been invited')
        }

        // Check if the collaborator already has a profile (existing user)
        const { data: profile } = await supabase
            .from('profiles')
            .select('id')
            .eq('email', email)
            .maybeSingle()

        const { data, error } = await supabase
            .from('collaborators')
            .insert({
                assignment_id: assignmentId,
                owner_id: ownerId,
                collaborator_email: email,
                collaborator_id: profile?.id || null,
                role,
                status: 'pending'
            })
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Get all collaborators for an assignment
    async getByAssignment(assignmentId) {
        const { data, error } = await supabase
            .from('collaborators')
            .select('*')
            .eq('assignment_id', assignmentId)
            .order('created_at', { ascending: true })

        if (error) throw error
        return data || []
    },

    // Get pending invitations for the current user (by email)
    async getPendingInvites(userEmail) {
        const { data, error } = await supabase
            .from('collaborators')
            .select(`
        *,
        assignments:assignment_id (
          id, title, description, deadline, priority, status
        )
      `)
            .eq('collaborator_email', userEmail)
            .eq('status', 'pending')
            .order('created_at', { ascending: false })

        if (error) throw error
        return data || []
    },

    // Accept an invitation
    async acceptInvite(inviteId, userId) {
        const { data, error } = await supabase
            .from('collaborators')
            .update({
                status: 'accepted',
                collaborator_id: userId
            })
            .eq('id', inviteId)
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Decline an invitation
    async declineInvite(inviteId) {
        const { data, error } = await supabase
            .from('collaborators')
            .update({ status: 'declined' })
            .eq('id', inviteId)
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Remove a collaborator (by owner or self)
    async remove(collaboratorId) {
        const { error } = await supabase
            .from('collaborators')
            .delete()
            .eq('id', collaboratorId)

        if (error) throw error
    },

    // Get assignments shared with the current user
    async getSharedAssignments(userId) {
        const { data, error } = await supabase
            .from('collaborators')
            .select(`
        id,
        role,
        owner_id,
        assignments:assignment_id (
          *,
          subtasks (*)
        )
      `)
            .eq('collaborator_id', userId)
            .eq('status', 'accepted')
            .order('created_at', { ascending: false })

        if (error) throw error

        // Flatten: return assignments with collaboration metadata
        return (data || [])
            .filter(c => c.assignments)
            .map(c => ({
                ...c.assignments,
                _collaboration: {
                    id: c.id,
                    role: c.role,
                    owner_id: c.owner_id
                }
            }))
    },

    // Update collaborator role
    async updateRole(collaboratorId, role) {
        const { data, error } = await supabase
            .from('collaborators')
            .update({ role })
            .eq('id', collaboratorId)
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Count pending invitations for badge
    async countPending(userEmail) {
        const { data, error } = await supabase
            .from('collaborators')
            .select('id', { count: 'exact' })
            .eq('collaborator_email', userEmail)
            .eq('status', 'pending')

        if (error) throw error
        return data?.length || 0
    }
}
