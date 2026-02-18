import { useState } from 'react'
import { Trash2, Plus } from 'lucide-react'
import { subtasksService } from '../../services/subtasks'
import styles from './SubtaskList.module.css'

export default function SubtaskList({ assignmentId, subtasks, onSubtasksChange, editable = true }) {
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('')

  const completedCount = subtasks.filter(s => s.completed).length
  const progress = subtasks.length > 0 ? (completedCount / subtasks.length) * 100 : 0

  const handleToggle = async (subtask) => {
    try {
      await subtasksService.update(subtask.id, { completed: !subtask.completed })
      onSubtasksChange()
    } catch (error) {
      console.error('Failed to toggle subtask:', error)
    }
  }

  const handleDelete = async (subtaskId) => {
    try {
      await subtasksService.delete(subtaskId)
      onSubtasksChange()
    } catch (error) {
      console.error('Failed to delete subtask:', error)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!newSubtaskTitle.trim()) return

    try {
      await subtasksService.create({
        assignment_id: assignmentId,
        title: newSubtaskTitle.trim(),
        completed: false
      })
      setNewSubtaskTitle('')
      onSubtasksChange()
    } catch (error) {
      console.error('Failed to add subtask:', error)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.title}>
          Subtasks {subtasks.length > 0 && `(${completedCount}/${subtasks.length})`}
        </span>
        <span className={styles.progress}>{Math.round(progress)}% complete</span>
      </div>

      {subtasks.length > 0 && (
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${progress}%` }} />
        </div>
      )}

      {subtasks.length === 0 ? (
        <div className={styles.empty}>No subtasks yet</div>
      ) : (
        <div className={styles.list}>
          {subtasks.map((subtask) => (
            <div key={subtask.id} className={styles.item}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={subtask.completed}
                onChange={() => handleToggle(subtask)}
                disabled={!editable}
              />
              <span className={`${styles.title} ${subtask.completed ? styles.completed : ''}`}>
                {subtask.title}
              </span>
              {editable && (
                <button
                  className={styles.deleteButton}
                  onClick={() => handleDelete(subtask.id)}
                  title="Delete subtask"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {editable && (
        <form className={styles.addForm} onSubmit={handleAdd}>
          <input
            type="text"
            className={styles.input}
            placeholder="Add a subtask..."
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
          />
          <button type="submit" className={styles.addButton} disabled={!newSubtaskTitle.trim()}>
            <Plus size={16} />
          </button>
        </form>
      )}
    </div>
  )
}
