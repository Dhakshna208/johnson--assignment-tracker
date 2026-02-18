import { Circle } from 'lucide-react'
import styles from './StatusBadge.module.css'

export default function StatusBadge({ status }) {
  const statusClass = status === 'not-started' ? styles.notStarted : status === 'in-progress' ? styles.inProgress : styles.completed

  return (
    <span className={`${styles.badge} ${statusClass}`}>
      <Circle size={8} fill="currentColor" />
      {status.replace('-', ' ')}
    </span>
  )
}
