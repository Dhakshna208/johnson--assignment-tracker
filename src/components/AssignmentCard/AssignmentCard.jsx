import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Edit, Trash2, Check, UserPlus, Users } from 'lucide-react'
import { formatDateTime } from '../../utils/dateHelpers'
import PriorityBadge from '../PriorityBadge/PriorityBadge'
import StatusBadge from '../StatusBadge/StatusBadge'
import Countdown from '../Countdown/Countdown'
import InviteModal from '../InviteModal/InviteModal'
import styles from './AssignmentCard.module.css'

export default function AssignmentCard({ assignment, onEdit, onDelete, onComplete, isShared }) {
  const [showInviteModal, setShowInviteModal] = useState(false)

  const completedSubtasks = assignment.subtasks?.filter(s => s.completed).length || 0
  const totalSubtasks = assignment.subtasks?.length || 0
  const progress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0

  return (
    <>
      <div className={styles.card}>
        {isShared && (
          <div className={styles.sharedBanner}>
            <Users size={14} />
            <span>Shared with you · {assignment._collaboration?.role}</span>
          </div>
        )}

        <div className={styles.header}>
          <div>
            <h3 className={styles.title}>{assignment.title}</h3>
            {assignment.description && (
              <p className={styles.description}>{assignment.description}</p>
            )}
          </div>
          <div className={styles.badges}>
            <PriorityBadge priority={assignment.priority} />
            <StatusBadge status={assignment.status} />
          </div>
        </div>

        <div className={styles.meta}>
          <div className={styles.metaItem}>
            <Calendar className={styles.metaIcon} size={16} />
            <span className={styles.deadline}>{formatDateTime(assignment.deadline)}</span>
          </div>
          <Countdown deadline={assignment.deadline} />
        </div>

        {totalSubtasks > 0 && (
          <div className={styles.progressContainer}>
            <div className={styles.progressLabel}>
              <span>Progress</span>
              <span>{completedSubtasks}/{totalSubtasks} ({Math.round(progress)}%)</span>
            </div>
            <div className={styles.progressBar}>
              <div className={styles.progressFill} style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className={styles.actions}>
          {!isShared && (
            <button
              className={`${styles.actionButton} ${styles.inviteButton}`}
              onClick={() => setShowInviteModal(true)}
              title="Invite collaborators"
            >
              <UserPlus size={16} />
              Invite
            </button>
          )}
          <Link to={`/assignments/${assignment.id}/edit`} className={styles.actionButton}>
            <Edit size={16} />
            Edit
          </Link>
          <button
            className={`${styles.actionButton} ${styles.completeButton} ${assignment.status === 'completed' ? styles.completed : ''}`}
            onClick={() => onComplete(assignment)}
          >
            <Check size={16} />
            {assignment.status === 'completed' ? 'Done' : 'Complete'}
          </button>
          {!isShared && (
            <button
              className={`${styles.actionButton} ${styles.deleteButton}`}
              onClick={() => onDelete(assignment)}
            >
              <Trash2 size={16} />
              Delete
            </button>
          )}
        </div>
      </div>

      {showInviteModal && (
        <InviteModal
          assignment={assignment}
          onClose={() => setShowInviteModal(false)}
        />
      )}
    </>
  )
}
