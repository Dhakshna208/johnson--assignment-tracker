import { AlertTriangle } from 'lucide-react'
import styles from './PriorityBadge.module.css'

export default function PriorityBadge({ priority }) {
  return (
    <span className={`${styles.badge} ${styles[priority]}`}>
      <AlertTriangle size={12} />
      {priority}
    </span>
  )
}
