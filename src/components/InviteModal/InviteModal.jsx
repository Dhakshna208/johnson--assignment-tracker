import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { collaborationsService } from '../../services/collaborations'
import { UserPlus, X, Trash2, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import styles from './InviteModal.module.css'

export default function InviteModal({ assignment, onClose }) {
    const { user } = useAuth()
    const [email, setEmail] = useState('')
    const [role, setRole] = useState('editor')
    const [loading, setLoading] = useState(false)
    const [collaborators, setCollaborators] = useState([])
    const [loadingCollaborators, setLoadingCollaborators] = useState(true)

    const isOwner = assignment.user_id === user.id

    useEffect(() => {
        loadCollaborators()
    }, [assignment.id])

    // Close on Escape
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handleEsc)
        return () => window.removeEventListener('keydown', handleEsc)
    }, [onClose])

    const loadCollaborators = async () => {
        try {
            setLoadingCollaborators(true)
            const data = await collaborationsService.getByAssignment(assignment.id)
            setCollaborators(data)
        } catch (error) {
            console.error('Failed to load collaborators:', error)
        } finally {
            setLoadingCollaborators(false)
        }
    }

    const handleInvite = async (e) => {
        e.preventDefault()

        if (!email.trim()) return

        if (email.trim().toLowerCase() === user.email.toLowerCase()) {
            toast.error("You can't invite yourself!")
            return
        }

        try {
            setLoading(true)
            await collaborationsService.invite(assignment.id, user.id, email.trim().toLowerCase(), role)
            toast.success(`Invitation sent to ${email}`)
            setEmail('')
            loadCollaborators()
        } catch (error) {
            toast.error(error.message || 'Failed to send invitation')
        } finally {
            setLoading(false)
        }
    }

    const handleRemove = async (collaborator) => {
        if (!window.confirm(`Remove ${collaborator.collaborator_email} from this assignment?`)) {
            return
        }

        try {
            await collaborationsService.remove(collaborator.id)
            toast.success('Collaborator removed')
            loadCollaborators()
        } catch (error) {
            toast.error('Failed to remove collaborator')
        }
    }

    const getInitials = (email) => {
        return email.substring(0, 2).toUpperCase()
    }

    const getAvatarClass = (status) => {
        switch (status) {
            case 'accepted': return styles.avatarAccepted
            case 'declined': return styles.avatarDeclined
            default: return styles.avatarPending
        }
    }

    const getStatusClass = (status) => {
        switch (status) {
            case 'accepted': return styles.statusAccepted
            case 'declined': return styles.statusDeclined
            default: return styles.statusPending
        }
    }

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <div className={styles.headerTitle}>
                        <Users size={20} />
                        <h2>Collaborators</h2>
                    </div>
                    <button className={styles.closeButton} onClick={onClose} aria-label="Close">
                        <X size={18} />
                    </button>
                </div>

                <div className={styles.body}>
                    {isOwner && (
                        <form className={styles.inviteForm} onSubmit={handleInvite}>
                            <input
                                type="email"
                                className={styles.emailInput}
                                placeholder="Enter email to invite..."
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                            <select
                                className={styles.roleSelect}
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            >
                                <option value="editor">Editor</option>
                                <option value="viewer">Viewer</option>
                            </select>
                            <button
                                type="submit"
                                className={styles.sendButton}
                                disabled={loading || !email.trim()}
                            >
                                <UserPlus size={16} />
                                {loading ? '...' : 'Invite'}
                            </button>
                        </form>
                    )}

                    <div className={styles.section}>
                        <div className={styles.sectionTitle}>
                            {collaborators.length > 0
                                ? `${collaborators.length} collaborator${collaborators.length !== 1 ? 's' : ''}`
                                : 'No collaborators yet'}
                        </div>

                        {loadingCollaborators ? (
                            <div className={styles.emptyState}>
                                <p>Loading...</p>
                            </div>
                        ) : collaborators.length === 0 ? (
                            <div className={styles.emptyState}>
                                <Users size={40} />
                                <p>
                                    {isOwner
                                        ? 'Invite others by entering their email above.'
                                        : 'No collaborators on this assignment.'}
                                </p>
                            </div>
                        ) : (
                            <div className={styles.collaboratorsList}>
                                {collaborators.map((collab) => (
                                    <div key={collab.id} className={styles.collaboratorItem}>
                                        <div className={styles.collaboratorInfo}>
                                            <div className={`${styles.avatar} ${getAvatarClass(collab.status)}`}>
                                                {getInitials(collab.collaborator_email)}
                                            </div>
                                            <div className={styles.collaboratorDetails}>
                                                <span className={styles.collaboratorEmail}>
                                                    {collab.collaborator_email}
                                                </span>
                                                <div className={styles.collaboratorMeta}>
                                                    <span className={`${styles.statusBadge} ${getStatusClass(collab.status)}`}>
                                                        {collab.status}
                                                    </span>
                                                    <span className={styles.roleBadge}>{collab.role}</span>
                                                </div>
                                            </div>
                                        </div>
                                        {isOwner && (
                                            <div className={styles.collaboratorActions}>
                                                <button
                                                    className={styles.removeButton}
                                                    onClick={() => handleRemove(collab)}
                                                    title="Remove collaborator"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
