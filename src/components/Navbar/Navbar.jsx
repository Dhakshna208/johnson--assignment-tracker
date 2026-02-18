import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { collaborationsService } from '../../services/collaborations'
import { BookOpen, LogOut, Mail } from 'lucide-react'
import styles from './Navbar.module.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    if (user?.email) {
      loadPendingCount()
      // Poll for new invitations every 30 seconds
      const interval = setInterval(loadPendingCount, 30000)
      return () => clearInterval(interval)
    }
  }, [user])

  const loadPendingCount = async () => {
    try {
      const count = await collaborationsService.countPending(user.email)
      setPendingCount(count)
    } catch (error) {
      console.error('Failed to load pending count:', error)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className={styles.navbar}>
      <Link to="/" className={styles.logo}>
        <BookOpen className={styles.logoIcon} size={24} />
        <span>Assignment Tracker</span>
      </Link>

      <div className={styles.navLinks}>
        <Link to="/invitations" className={styles.invitationsLink} title="Invitations">
          <Mail size={18} />
          <span className={styles.invitationsText}>Invitations</span>
          {pendingCount > 0 && (
            <span className={styles.badge}>{pendingCount}</span>
          )}
        </Link>

        <div className={styles.userInfo}>
          <span className={styles.userEmail}>{user?.email}</span>
        </div>
        <button className={styles.logoutButton} onClick={handleLogout}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  )
}
