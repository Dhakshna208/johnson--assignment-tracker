import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { collaborationsService } from '../../services/collaborations'
import { Mail, Check, X, Calendar, Shield, Clock } from 'lucide-react'
import { formatDateTime } from '../../utils/dateHelpers'
import toast from 'react-hot-toast'
import styles from './Invitations.module.css'

export default function Invitations() {
    const { user } = useAuth()
    const [invites, setInvites] = useState([])
    const [loading, setLoading] = useState(true)
    const [processingId, setProcessingId] = useState(null)

    useEffect(() => {
        loadInvites()
    }, [user])

    const loadInvites = async () => {
        try {
            setLoading(true)
            const data = await collaborationsService.getPendingInvites(user.email)
            setInvites(data)
        } catch (error) {
            console.error('Failed to load invitations:', error)
            toast.error('Failed to load invitations')
        } finally {
            setLoading(false)
        }
    }

    const handleAccept = async (invite) => {
        try {
            setProcessingId(invite.id)
            await collaborationsService.acceptInvite(invite.id, user.id)
            toast.success(`You're now collaborating on "${invite.assignments?.title}"!`)
            setInvites(prev => prev.filter(i => i.id !== invite.id))
        } catch (error) {
            console.error('Failed to accept invite:', error)
            toast.error('Failed to accept invitation')
        } finally {
            setProcessingId(null)
        }
    }

    const handleDecline = async (invite) => {
        try {
            setProcessingId(invite.id)
            await collaborationsService.declineInvite(invite.id)
            toast.success('Invitation declined')
            setInvites(prev => prev.filter(i => i.id !== invite.id))
        } catch (error) {
            console.error('Failed to decline invite:', error)
            toast.error('Failed to decline invitation')
        } finally {
            setProcessingId(null)
        }
    }

    const getPriorityClass = (priority) => {
        switch (priority) {
            case 'high': return styles.priorityHigh
            case 'medium': return styles.priorityMedium
            case 'low': return styles.priorityLow
            default: return ''
        }
    }

    if (loading) {
        return <div className={styles.loading}>Loading invitations...</div>
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Invitations</h1>
                <p className={styles.subtitle}>
                    {invites.length > 0
                        ? `You have ${invites.length} pending invitation${invites.length !== 1 ? 's' : ''}`
                        : 'No pending invitations'}
                </p>
            </div>

            {invites.length === 0 ? (
                <div className={styles.emptyState}>
                    <Mail className={styles.emptyIcon} size={64} />
                    <h2 className={styles.emptyTitle}>All caught up!</h2>
                    <p className={styles.emptyText}>
                        When someone invites you to collaborate on an assignment, it will appear here.
                    </p>
                </div>
            ) : (
                invites.map((invite) => (
                    <div key={invite.id} className={styles.inviteCard}>
                        <div className={styles.inviteHeader}>
                            <h3 className={styles.inviteTitle}>
                                {invite.assignments?.title || 'Unknown Assignment'}
                            </h3>
                        </div>

                        {invite.assignments?.description && (
                            <p className={styles.inviteDescription}>
                                {invite.assignments.description}
                            </p>
                        )}

                        <div className={styles.inviteMeta}>
                            {invite.assignments?.deadline && (
                                <div className={styles.metaItem}>
                                    <Calendar size={14} />
                                    <span>{formatDateTime(invite.assignments.deadline)}</span>
                                </div>
                            )}
                            {invite.assignments?.priority && (
                                <div className={`${styles.metaItem} ${getPriorityClass(invite.assignments.priority)}`}>
                                    <Shield size={14} />
                                    <span style={{ textTransform: 'capitalize' }}>{invite.assignments.priority} priority</span>
                                </div>
                            )}
                            <div className={styles.metaItem}>
                                <Clock size={14} />
                                <span>Role: {invite.role}</span>
                            </div>
                        </div>

                        <div className={styles.inviteActions}>
                            <button
                                className={styles.acceptButton}
                                onClick={() => handleAccept(invite)}
                                disabled={processingId === invite.id}
                            >
                                <Check size={16} />
                                {processingId === invite.id ? 'Processing...' : 'Accept'}
                            </button>
                            <button
                                className={styles.declineButton}
                                onClick={() => handleDecline(invite)}
                                disabled={processingId === invite.id}
                            >
                                <X size={16} />
                                Decline
                            </button>
                        </div>
                    </div>
                ))
            )}
        </div>
    )
}
