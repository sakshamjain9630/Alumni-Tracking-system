import { useEffect, useState } from 'react'

export default function Events() {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')
  const [events, setEvents] = useState([])
  const [status, setStatus] = useState('')

  useEffect(() => {
    (async () => {
      const res = await fetch('http://localhost:4000/api/events', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setEvents(data)
    })()
  }, [token])

  const register = async (eventId) => {
    setStatus('')
    const res = await fetch(`http://localhost:4000/api/events/${eventId}/register`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    })
    const data = await res.json()
    setStatus(data.message || 'Registered')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Events</h1>
      {status && <div className="text-green-700 text-sm">{status}</div>}
      <div className="grid gap-4">
        {events.map(ev => (
          <div key={ev.EventID} className="bg-white rounded shadow p-4">
            <div className="font-semibold">{ev.Title}</div>
            <div className="text-sm text-gray-600">{new Date(ev.Date).toLocaleString()} • {ev.Venue}</div>
            <div className="text-sm mt-2">{ev.Description || 'No description'}</div>
            {role === 'Alumni' && (
              <button className="mt-3 bg-blue-600 text-white text-sm rounded px-3 py-1" onClick={() => register(ev.EventID)}>Register</button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}


