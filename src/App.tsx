import { useState, useEffect } from 'react'
import './App.css'
import type { Profile, Activity } from './types'
import { getWeekStart, getMonthStart, generateInsights, generateNextSteps } from './utils'
import Nav from './components/Nav'
import ProfileComponent from './components/Profile'
import ActivityLogger from './components/ActivityLogger'
import DataControls from './components/DataControls'
import Insights from './components/Insights'
import NextSteps from './components/NextSteps'
import Summaries from './components/Summaries'
import ActivityList from './components/ActivityList'

type View = 'profile' | 'log' | 'history'

const defaultProfile: Profile = {
  background: '',
  goals: '',
  skillAreas: ['TypeScript', 'React', 'System Design', 'AI/Agents']
}

const sampleProfile: Profile = {
  background: 'Full-stack developer interested in AI-assisted tools and internal applications. Comfortable with TypeScript, React, and modern web tooling.',
  goals: 'Build practical AI-powered products and deepen system design skills for a product builder role.',
  skillAreas: ['TypeScript', 'React', 'System Design', 'AI/Agents', 'PostgreSQL']
}

function getSampleActivities(): Activity[] {
  const today = new Date()
  const daysAgo = (n: number) => {
    const d = new Date(today)
    d.setDate(d.getDate() - n)
    return d.toISOString().split('T')[0]
  }

  return [
    { id: 's1', date: daysAgo(1), skillArea: 'TypeScript', description: 'Reviewed advanced types and utility types', minutes: 45 },
    { id: 's2', date: daysAgo(2), skillArea: 'React', description: 'Built a multi-view layout with component split', minutes: 60 },
    { id: 's3', date: daysAgo(3), skillArea: 'AI/Agents', description: 'Tested Groq API and prompt design for next steps', minutes: 40 },
    { id: 's4', date: daysAgo(4), skillArea: 'System Design', description: 'Sketched data flow for activity logging and summaries', minutes: 30 },
    { id: 's5', date: daysAgo(6), skillArea: 'TypeScript', description: 'Refactored App.tsx into smaller components', minutes: 50 },
    { id: 's6', date: daysAgo(8), skillArea: 'React', description: 'Added edit/delete for activities and skill areas', minutes: 35 },
    { id: 's7', date: daysAgo(10), skillArea: 'AI/Agents', description: 'Moved API key to Vercel serverless function', minutes: 25 },
    { id: 's8', date: daysAgo(12), skillArea: 'System Design', description: 'Planned weekly vs monthly aggregation logic', minutes: 40 }
  ]
}

export default function App() {
  const [profile, setProfile] = useState<Profile>(defaultProfile)
  const [activities, setActivities] = useState<Activity[]>([])
  const [view, setView] = useState<View>('profile')

  useEffect(() => {
    const savedProfile = localStorage.getItem('pla-profile')
    const savedActivities = localStorage.getItem('pla-activities')
    if (savedProfile) setProfile(JSON.parse(savedProfile))
    if (savedActivities) setActivities(JSON.parse(savedActivities))
  }, [])

  useEffect(() => {
    localStorage.setItem('pla-profile', JSON.stringify(profile))
  }, [profile])

  useEffect(() => {
    localStorage.setItem('pla-activities', JSON.stringify(activities))
  }, [activities])

  const updateProfile = (field: keyof Profile, value: string | string[]) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  const addActivity = (data: { date: string; skillArea: string; description: string; minutes: number }) => {
    const activity: Activity = {
      id: crypto.randomUUID(),
      ...data
    }
    setActivities(prev => [activity, ...prev])
  }

  const updateActivity = (id: string, updates: Partial<Activity>) => {
    setActivities(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a))
  }

  const deleteActivity = (id: string) => {
    if (confirm('Delete this activity?')) {
      setActivities(prev => prev.filter(a => a.id !== id))
    }
  }

  const handleImport = (data: { profile: Profile; activities: Activity[] }) => {
    setProfile(data.profile)
    setActivities(data.activities)
  }

  const loadSampleData = () => {
    if (activities.length > 0 && !confirm('This will replace your current data with sample data. Continue?')) return
    setProfile(sampleProfile)
    setActivities(getSampleActivities())
    setView('history')
  }

  const weekStart = getWeekStart()
  const thisWeekActivities = activities.filter(a => new Date(a.date) >= weekStart)
  const weeklyTotals = thisWeekActivities.reduce((acc, a) => {
    acc[a.skillArea] = (acc[a.skillArea] || 0) + a.minutes
    return acc
  }, {} as Record<string, number>)
  const totalMinutesThisWeek = thisWeekActivities.reduce((sum, a) => sum + a.minutes, 0)

  const monthStart = getMonthStart()
  const thisMonthActivities = activities.filter(a => new Date(a.date) >= monthStart)
  const monthlyTotals = thisMonthActivities.reduce((acc, a) => {
    acc[a.skillArea] = (acc[a.skillArea] || 0) + a.minutes
    return acc
  }, {} as Record<string, number>)
  const totalMinutesThisMonth = thisMonthActivities.reduce((sum, a) => sum + a.minutes, 0)

  const insights = generateInsights(profile, weeklyTotals, monthlyTotals, totalMinutesThisWeek)
  const nextSteps = generateNextSteps(profile, weeklyTotals, monthlyTotals, totalMinutesThisWeek)

  const isEmpty = activities.length === 0

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '28px 20px 48px', fontFamily: 'system-ui, sans-serif', color: '#eee' }}>
      <header style={{ textAlign: 'center', marginBottom: 28 }}>
        <h1 style={{ margin: '0 0 6px', fontSize: 28, fontWeight: 650, letterSpacing: '-0.02em' }}>
          Personal Learning Agent
        </h1>
        <p style={{ margin: 0, color: '#9ca3af', fontSize: 15 }}>
          Track skills, review progress, and get AI-guided next steps.
        </p>
      </header>

      <Nav current={view} onChange={setView} />

      {isEmpty && view === 'profile' && (
        <div style={{ background: '#1a2332', border: '1px solid #3b82f6', borderRadius: 12, padding: '18px 16px', marginBottom: 24, textAlign: 'center' }}>
          <p style={{ margin: '0 0 14px', fontSize: 15, lineHeight: 1.5 }}>
            New here? Load sample data to see weekly summaries, insights, and AI suggestions in action.
          </p>
          <button
            onClick={loadSampleData}
            style={{ padding: '9px 18px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}
          >
            Load Sample Data
          </button>
        </div>
      )}

      {view === 'profile' && (
        <>
          <ProfileComponent profile={profile} onUpdate={updateProfile} />
          <DataControls profile={profile} activities={activities} onImport={handleImport} onLoadSample={loadSampleData} />
        </>
      )}

      {view === 'log' && (
        <ActivityLogger profile={profile} onAdd={addActivity} />
      )}

      {view === 'history' && (
        <>
          <Insights insights={insights} />
          <NextSteps
            nextSteps={nextSteps}
            background={profile.background}
            goals={profile.goals}
            recentActivities={activities.slice(0, 10).map(a => ({
              skillArea: a.skillArea,
              minutes: a.minutes,
              description: a.description
            }))}
          />
          <Summaries
            title="This Week"
            total={totalMinutesThisWeek}
            totals={weeklyTotals}
            emptyMessage="No activity this week yet. Log a short session to start building momentum."
          />
          <Summaries
            title="This Month"
            total={totalMinutesThisMonth}
            totals={monthlyTotals}
            emptyMessage="Nothing logged this month. A few focused sessions will start to show here."
          />
          <ActivityList
            activities={activities}
            profile={profile}
            onUpdate={updateActivity}
            onDelete={deleteActivity}
          />
        </>
      )}
    </div>
  )
}
