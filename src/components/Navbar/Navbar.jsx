import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { BookOpen, LogOut } from 'lucide-react'
import styles from './Navbar.module.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className={styles.navbar}>
      <div className={styles.logo}>
        <BookOpen className={styles.logoIcon} size={24} />
        <span>Assignment Tracker</span>
      </div>

      <div className={styles.navLinks}>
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
