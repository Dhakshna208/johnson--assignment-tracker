import { useState, useEffect } from 'react'
import { Clock } from 'lucide-react'
import { getTimeRemaining } from '../../utils/dateHelpers'
import styles from './Countdown.module.css'

export default function Countdown({ deadline }) {
  const [timeLeft, setTimeLeft] = useState(getTimeRemaining(deadline))

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeRemaining(deadline))
    }, 60000) // Update every minute

    return () => clearInterval(interval)
  }, [deadline])

  const getStatusClass = () => {
    if (timeLeft.expired) return styles.expired
    if (timeLeft.days === 0 && timeLeft.hours < 24) return styles.dueSoon
    return styles.onTrack
  }

  return (
    <div className={styles.countdown}>
      <Clock className={styles.icon} size={16} />
      <span className={`${styles.text} ${getStatusClass()}`}>
        {timeLeft.text}
      </span>
    </div>
  )
}
