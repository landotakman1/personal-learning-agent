import React, { useState } from 'react'
import type { Activity, Profile } from '../types'

const cardStyle: React.CSSProperties = {
  background: '#1e1e1e',
  border: '1px solid #333',
  borderRadius: 12,
  boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
  padding: 24,
  marginBottom: 24
}

interface Props {
  activities: Activity[]
  profile: Profile
  onUpdate: (id: string, updates: Partial<Activity>) => void
  onDelete: (id: string) => void
}

export default function ActivityList({ activities, profile, onUpdate, onDelete }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<Activity>>({})

  const startEdit = (activity: Activity) => {
    setEditingId(activity.id)
    setEditForm({ ...activity })
  }

  const saveEdit = () => {
    if (editingId && editForm) {
      onUpdate(editingId, editForm)
      setEditingId(null)
    }
  }

  const cancelEdit = () => setEditingId(null)

  if (activities.length === 0) {
    return (
      <section style={cardStyle}>
        <h2 style={{ marginTop: 0, textAlign: 'center' }}>Recent Activities</h2>
        <p style={{ color: '#9ca3af', textAlign: 'center', lineHeight: 1.5, margin: '8px 0 0' }}>
          No activities logged yet. Switch to <strong>Log Activity</strong> to record your first session.
        </p>
      </section>
    )
  }

  return (
    <section style={cardStyle}>
      <h2 style={{ marginTop: 0, textAlign: 'center' }}>Recent Activities</h2>
      <div style={{ maxHeight: 420, overflowY: 'auto', paddingRight: 4 }}>
        {activities.map(activity => (
          <div key={activity.id} style={{ padding: '14px 0', borderBottom: '1px solid #333' }}>
            {editingId === activity.id ? (
              <div style={{ display: 'grid', gap: 8 }}>
                <input
                  type="date"
                  value={editForm.date || ''}
                  onChange={e => setEditForm({ ...editForm, date: e.target.value })}
                  style={{ padding: 8, borderRadius: 6, border: '1px solid #444', background: '#1a1a1a', color: '#eee' }}
                />
                <select
                  value={editForm.skillArea || ''}
                  onChange={e => setEditForm({ ...editForm, skillArea: e.target.value })}
                  style={{ padding: 8, borderRadius: 6, border: '1px solid #444', background: '#1a1a1a', color: '#eee' }}
                >
                  {profile.skillAreas.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <input
                  value={editForm.description || ''}
                  onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                  placeholder="Description"
                  style={{ padding: 8, borderRadius: 6, border: '1px solid #444', background: '#1a1a1a', color: '#eee' }}
                />
                <input
                  type="number"
                  value={editForm.minutes || ''}
                  onChange={e => setEditForm({ ...editForm, minutes: Number(e.target.value) })}
                  placeholder="Minutes"
                  style={{ padding: 8, borderRadius: 6, border: '1px solid #444', background: '#1a1a1a', color: '#eee', width: 110 }}
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={saveEdit} style={{ padding: '6px 14px', background: '#22c55e', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 500 }}>Save</button>
                  <button onClick={cancelEdit} style={{ padding: '6px 14px', background: '#444', color: '#eee', border: 'none', borderRadius: 6, cursor: 'pointer' }}>Cancel</button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: '#9ca3af', marginBottom: 4 }}>{activity.date}</div>
                  <div>
                    <strong>{activity.skillArea}</strong>
                    <span style={{ color: '#9ca3af', marginLeft: 8 }}>{activity.minutes} min</span>
                  </div>
                  <div style={{ marginTop: 4, fontSize: 15, lineHeight: 1.4 }}>{activity.description}</div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button onClick={() => startEdit(activity)} style={{ padding: '5px 12px', background: '#3a3a3a', color: '#eee', border: '1px solid #555', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}>Edit</button>
                  <button onClick={() => onDelete(activity.id)} style={{ padding: '5px 12px', background: '#dc2626', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}>Delete</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
