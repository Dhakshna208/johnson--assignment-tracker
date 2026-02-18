import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { assignmentsService } from '../../services/assignments'
import { collaborationsService } from '../../services/collaborations'
import AssignmentCard from '../../components/AssignmentCard/AssignmentCard'
import FilterBar from '../../components/FilterBar/FilterBar'
import { Plus, FolderOpen, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  const { user } = useAuth()
  const [assignments, setAssignments] = useState([])
  const [sharedAssignments, setSharedAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [activeTab, setActiveTab] = useState('my')
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    search: ''
  })

  useEffect(() => {
    loadAssignments()
    loadStats()
    loadSharedAssignments()
  }, [user])

  const loadAssignments = async () => {
    try {
      setLoading(true)
      const data = await assignmentsService.getAll(user.id)
      setAssignments(data || [])
    } catch (error) {
      console.error('Failed to load assignments:', error)
      toast.error('Failed to load assignments')
    } finally {
      setLoading(false)
    }
  }

  const loadSharedAssignments = async () => {
    try {
      const data = await collaborationsService.getSharedAssignments(user.id)
      setSharedAssignments(data || [])
    } catch (error) {
      console.error('Failed to load shared assignments:', error)
    }
  }

  const loadStats = async () => {
    try {
      const data = await assignmentsService.getStats(user.id)
      setStats(data)
    } catch (error) {
      console.error('Failed to load stats:', error)
    }
  }

  const handleDelete = async (assignment) => {
    if (!window.confirm(`Are you sure you want to delete "${assignment.title}"?`)) {
      return
    }

    try {
      await assignmentsService.delete(assignment.id)
      toast.success('Assignment deleted')
      loadAssignments()
      loadStats()
    } catch (error) {
      console.error('Failed to delete assignment:', error)
      toast.error('Failed to delete assignment')
    }
  }

  const handleComplete = async (assignment) => {
    const newStatus = assignment.status === 'completed' ? 'not-started' : 'completed'

    try {
      await assignmentsService.update(assignment.id, { status: newStatus })
      toast.success(newStatus === 'completed' ? 'Assignment completed!' : 'Assignment reopened')
      loadAssignments()
      loadSharedAssignments()
      loadStats()
    } catch (error) {
      console.error('Failed to update assignment:', error)
      toast.error('Failed to update assignment')
    }
  }

  const currentAssignments = activeTab === 'my' ? assignments : sharedAssignments

  const filteredAssignments = currentAssignments.filter((assignment) => {
    if (filters.status !== 'all' && assignment.status !== filters.status) {
      return false
    }
    if (filters.priority !== 'all' && assignment.priority !== filters.priority) {
      return false
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      return (
        assignment.title.toLowerCase().includes(searchLower) ||
        (assignment.description && assignment.description.toLowerCase().includes(searchLower))
      )
    }
    return true
  })

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
        Loading...
      </div>
    )
  }

  return (
    <div>
      <div className={styles.header}>
        <h1 className={styles.title}>My Assignments</h1>
        <Link to="/assignments/new" className={styles.addButton}>
          <Plus size={20} />
          New Assignment
        </Link>
      </div>

      {stats && (
        <div className={styles.stats}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.total}</div>
            <div className={styles.statLabel}>Total Assignments</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.completed}</div>
            <div className={styles.statLabel}>Completed</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.highPriority}</div>
            <div className={styles.statLabel}>High Priority</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>
              {stats.inProgress + stats.notStarted}
            </div>
            <div className={styles.statLabel}>In Progress</div>
          </div>
        </div>
      )}

      {/* Tabs for My / Shared assignments */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'my' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('my')}
        >
          <FolderOpen size={16} />
          My Assignments
          <span className={styles.tabCount}>{assignments.length}</span>
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'shared' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('shared')}
        >
          <Users size={16} />
          Shared With Me
          {sharedAssignments.length > 0 && (
            <span className={`${styles.tabCount} ${styles.tabCountHighlight}`}>
              {sharedAssignments.length}
            </span>
          )}
        </button>
      </div>

      <FilterBar filters={filters} onFilterChange={setFilters} />

      {filteredAssignments.length === 0 ? (
        <div className={styles.empty}>
          <FolderOpen className={styles.emptyIcon} size={64} />
          <h2 className={styles.emptyTitle}>No assignments found</h2>
          <p className={styles.emptyText}>
            {activeTab === 'my'
              ? assignments.length === 0
                ? "You haven't created any assignments yet. Click 'New Assignment' to get started."
                : 'Try adjusting your filters or search terms.'
              : sharedAssignments.length === 0
                ? 'No one has shared assignments with you yet.'
                : 'Try adjusting your filters or search terms.'
            }
          </p>
        </div>
      ) : (
        <div className={styles.assignmentsGrid}>
          {filteredAssignments.map((assignment) => (
            <AssignmentCard
              key={assignment.id}
              assignment={assignment}
              onDelete={handleDelete}
              onComplete={handleComplete}
              isShared={activeTab === 'shared'}
            />
          ))}
        </div>
      )}
    </div>
  )
}
