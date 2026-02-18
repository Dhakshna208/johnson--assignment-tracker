import { Search, X } from 'lucide-react'
import styles from './FilterBar.module.css'

export default function FilterBar({ filters, onFilterChange }) {
  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.search.trim() !== ''

  const handleReset = () => {
    onFilterChange({
      status: 'all',
      priority: 'all',
      search: ''
    })
  }

  return (
    <div className={styles.container}>
      <div className={`${styles.filterGroup} ${styles.searchContainer}`}>
        <div style={{ position: 'relative', width: '100%' }}>
          <Search className={styles.searchIcon} size={16} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search assignments..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          />
        </div>
      </div>

      <div className={styles.filterGroup}>
        <label className={styles.label}>Status:</label>
        <select
          className={styles.select}
          value={filters.status}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
        >
          <option value="all">All</option>
          <option value="not-started">Not Started</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className={styles.filterGroup}>
        <label className={styles.label}>Priority:</label>
        <select
          className={styles.select}
          value={filters.priority}
          onChange={(e) => onFilterChange({ ...filters, priority: e.target.value })}
        >
          <option value="all">All</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <button
        className={styles.resetButton}
        onClick={handleReset}
        disabled={!hasActiveFilters}
      >
        <X size={16} />
        Reset
      </button>
    </div>
  )
}
