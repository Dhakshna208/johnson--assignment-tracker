import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { assignmentsService } from '../../services/assignments'
import SubtaskList from '../../components/SubtaskList/SubtaskList'
import toast from 'react-hot-toast'
import styles from './AssignmentForm.module.css'

export default function AssignmentForm() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const isEditing = !!id

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: '',
    priority: 'medium',
    status: 'not-started'
  })
  const [subtasks, setSubtasks] = useState([])

  useEffect(() => {
    if (isEditing) {
      loadAssignment()
    }
  }, [id])

  const loadAssignment = async () => {
    try {
      setLoading(true)
      const data = await assignmentsService.getById(id)
      if (data) {
        setFormData({
          title: data.title,
          description: data.description || '',
          deadline: data.deadline ? data.deadline.slice(0, 16) : '',
          priority: data.priority,
          status: data.status
        })
        setSubtasks(data.subtasks || [])
      }
    } catch (error) {
      console.error('Failed to load assignment:', error)
      toast.error('Failed to load assignment')
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title || !formData.deadline) {
      toast.error('Please fill in all required fields')
      return
    }

    setSaving(true)

    try {
      const assignmentData = {
        user_id: user.id,
        title: formData.title,
        description: formData.description,
        deadline: new Date(formData.deadline).toISOString(),
        priority: formData.priority,
        status: formData.status
      }

      if (isEditing) {
        await assignmentsService.update(id, assignmentData)
        toast.success('Assignment updated!')
      } else {
        await assignmentsService.create(assignmentData)
        toast.success('Assignment created!')
      }

      navigate('/')
    } catch (error) {
      console.error('Failed to save assignment:', error)
      toast.error('Failed to save assignment')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
        Loading...
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          {isEditing ? 'Edit Assignment' : 'New Assignment'}
        </h1>
        <p className={styles.subtitle}>
          {isEditing ? 'Update your assignment details' : 'Create a new assignment to track'}
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Basic Information</h2>

          <div className={styles.group}>
            <label htmlFor="title" className={styles.label}>
              Title <span className={styles.required}>*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              className={styles.input}
              placeholder="e.g., Complete math assignment"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.group}>
            <label htmlFor="description" className={styles.label}>Description</label>
            <textarea
              id="description"
              name="description"
              className={styles.textarea}
              placeholder="Add any details about this assignment..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className={styles.row}>
            <div className={styles.group}>
              <label htmlFor="deadline" className={styles.label}>
                Deadline <span className={styles.required}>*</span>
              </label>
              <input
                id="deadline"
                name="deadline"
                type="datetime-local"
                className={styles.input}
                value={formData.deadline}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.group}>
              <label htmlFor="priority" className={styles.label}>Priority</label>
              <select
                id="priority"
                name="priority"
                className={styles.select}
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className={styles.group}>
              <label htmlFor="status" className={styles.label}>Status</label>
              <select
                id="status"
                name="status"
                className={styles.select}
                value={formData.status}
                onChange={handleChange}
              >
                <option value="not-started">Not Started</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {isEditing && (
          <div className={`${styles.section} ${styles.subtasksSection}`}>
            <h2 className={styles.sectionTitle}>Subtasks</h2>
            <SubtaskList
              assignmentId={id}
              subtasks={subtasks}
              onSubtasksChange={loadAssignment}
              editable={true}
            />
          </div>
        )}

        <div className={styles.actions}>
          <button
            type="button"
            className={`${styles.button} ${styles.secondary}`}
            onClick={() => navigate('/')}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`${styles.button} ${styles.primary}`}
            disabled={saving}
          >
            {saving ? 'Saving...' : (isEditing ? 'Update Assignment' : 'Create Assignment')}
          </button>
        </div>
      </form>
    </div>
  )
}
