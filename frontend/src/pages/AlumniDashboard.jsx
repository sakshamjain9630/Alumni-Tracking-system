import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function AlumniDashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const [me, setMe] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activePage, setActivePage] = useState('Dashboard')
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const [events, setEvents] = useState([])
  const [jobPosts, setJobPosts] = useState([])
  const [eventsAttended, setEventsAttended] = useState(() => {
    const stored = localStorage.getItem('eventsAttended')
    return stored ? parseInt(stored) : 0
  })
  const [totalJobPosts, setTotalJobPosts] = useState(() => {
    const stored = localStorage.getItem('totalJobPosts')
    return stored ? parseInt(stored) : 0
  })
  const [showRegistrationModal, setShowRegistrationModal] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [registrationForm, setRegistrationForm] = useState({ name: '', dob: '', paymentAmount: '', paymentMethod: '' })

  useEffect(() => {
    (async () => {
      const res = await fetch('http://localhost:4000/api/alumni/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setMe(data)
    })()
  }, [token])

  useEffect(() => {
    localStorage.setItem('eventsAttended', eventsAttended.toString())
  }, [eventsAttended])

  useEffect(() => {
    localStorage.setItem('totalJobPosts', totalJobPosts.toString())
  }, [totalJobPosts])

  useEffect(() => {
    if (activePage === 'View Events' || activePage === 'Dashboard') {
      (async () => {
        try {
          const res = await fetch('http://localhost:4000/api/events', {
            headers: { Authorization: `Bearer ${token}` }
          })
          const data = await res.json()
          setEvents(data || [])
        } catch (error) {
          console.error('Failed to fetch events:', error)
        }
      })()
    }
  }, [activePage, token])

  const handleRegisterEvent = (event) => {
    setSelectedEvent(event)
    setShowRegistrationModal(true)
  }

  const submitRegistration = (e) => {
    e.preventDefault()
    // Here you would typically send the registration data to the backend
    console.log('Registration data:', {
      event: selectedEvent,
      form: registrationForm
    })
    
    // Increase events attended counter
    setEventsAttended(eventsAttended + 1)
    
    // Close modal and reset form
    setShowRegistrationModal(false)
    setRegistrationForm({ name: '', dob: '', paymentAmount: '', paymentMethod: '' })
    setSelectedEvent(null)
    alert('Successfully registered for the event!')
  }

  const handlePostJobSubmit = (e) => {
    e.preventDefault()
    // Here you would typically send the job post to the backend
    setTotalJobPosts(totalJobPosts + 1)
    alert('Job post submitted successfully!')
    // Reset form
    e.target.reset()
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-gray-900 text-white px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded flex items-center justify-center"
        >
          <span className="text-white text-xl">☰</span>
        </button>
        <h1 className="text-xl font-bold uppercase">College Alumni System</h1>
        <div className="relative">
          <button
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded flex items-center gap-2"
          >
            <span className="text-2xl">👤</span>
            <span className="font-medium">{me?.FullName || 'John Doe'}</span>
            <span>▼</span>
          </button>
          {showProfileDropdown && (
            <div className="absolute right-0 mt-2 bg-white text-gray-900 rounded shadow-lg py-2 min-w-[150px] z-10">
              <button
                onClick={logout}
                className="block w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="bg-gray-900 text-white w-64 flex-shrink-0 flex flex-col">
            {/* User Profile Section */}
            <div className="p-6 border-b border-orange-500">
              <div className="text-4xl mb-2">👤</div>
              <div className="font-semibold text-lg">{me?.FullName || 'John Doe'}</div>
              <div className="text-green-400 text-sm mt-1">{me?.Email || '@johntcs@t.com'}</div>
            </div>

            {/* Separator */}
            <div className="h-1 bg-orange-500"></div>

            {/* Navigation */}
            <nav className="flex-1 p-4">
              <div className="text-white text-sm font-semibold mb-4">General</div>
              <div className="space-y-2">
                <NavItem
                  icon="⚙️"
                  label="Dashboard"
                  active={activePage === 'Dashboard'}
                  onClick={() => setActivePage('Dashboard')}
                />
                <NavItem
                  icon="⏰"
                  label="Post Job"
                  active={activePage === 'Post Job'}
                  onClick={() => setActivePage('Post Job')}
                  hasDropdown
                />
                <NavItem
                  icon="👥"
                  label="View Events"
                  active={activePage === 'View Events'}
                  onClick={() => setActivePage('View Events')}
                />
                <NavItem
                  icon="👥"
                  label="Status of Job Post"
                  active={activePage === 'Status of Job Post'}
                  onClick={() => setActivePage('Status of Job Post')}
                />
              </div>
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-white">
          <div className="p-8">
            {activePage === 'Post Job' && (
              <div>
                <h2 className="text-3xl font-bold mb-6 text-gray-900">Add Jobs</h2>
                <form onSubmit={handlePostJobSubmit} className="space-y-6">
                  <FormField label="Job Title" index={0} />
                  <FormField label="Name of Company" index={1} />
                  <FormField label="Location" index={2} />
                  <FormField label="Vacancy" index={3} />
                  <FormField label="Designation" index={4} />
                  <FormField label="Description" isTextarea index={5} />
                  <div className="flex justify-end">
                    <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg font-medium">
                      Submit Job Post
                    </button>
                  </div>
                </form>
              </div>
            )}
            {activePage === 'Dashboard' && (
              <div>
                <h2 className="text-3xl font-bold mb-6 text-gray-900">Dashboard</h2>
                {me && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Info</h3>
                      <div className="space-y-3">
                        <div>
                          <div className="text-sm text-gray-500">Name</div>
                          <div className="font-medium text-gray-900">{me.FullName}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Email</div>
                          <div className="font-medium text-gray-900">{me.Email}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Organization</div>
                          <div className="font-medium text-gray-900">{me.Organization || 'Not specified'}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Job Title</div>
                          <div className="font-medium text-gray-900">{me.JobTitle || 'Not specified'}</div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                          <span className="text-gray-700">Events Attended</span>
                          <span className="text-2xl font-bold text-blue-600">{eventsAttended + 12}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                          <span className="text-gray-700">Job Posts</span>
                          <span className="text-2xl font-bold text-green-600">{totalJobPosts + 5}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                          <span className="text-gray-700">Connections</span>
                          <span className="text-2xl font-bold text-purple-600">48</span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Events</h3>
                      <div className="space-y-3">
                        {events.slice(0, 3).map(event => (
                          <div key={event.EventID} className="border-l-4 border-orange-500 pl-3 py-2">
                            <div className="font-medium text-gray-900">{event.Title}</div>
                            <div className="text-sm text-gray-600">
                              {new Date(event.Date).toLocaleDateString()}
                            </div>
                          </div>
                        ))}
                        {events.length === 0 && (
                          <div className="text-gray-500 text-sm">No upcoming events</div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600">📅</span>
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">Registered for Alumni Reunion 2024</div>
                        <div className="text-sm text-gray-600">2 days ago</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-green-600">💼</span>
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">Posted a job opening at Tech Corp</div>
                        <div className="text-sm text-gray-600">5 days ago</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <span className="text-purple-600">👥</span>
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">Connected with 3 new alumni</div>
                        <div className="text-sm text-gray-600">1 week ago</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {activePage === 'View Events' && (
              <div>
                <h2 className="text-3xl font-bold mb-6 text-gray-900">View Events</h2>
                {events.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <div className="text-gray-500 text-lg">No events available at the moment</div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {events.map(event => (
                      <div key={event.EventID} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{event.Title}</h3>
                        <p className="text-sm text-gray-600 mb-4">{event.EventType}</p>
                        <div className="space-y-2 text-sm mb-4">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500">📅</span>
                            <span>{new Date(event.Date).toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500">📍</span>
                            <span>{event.Venue}</span>
                          </div>
                          {event.Description && (
                            <div className="mt-3 text-gray-700">
                              <p className="line-clamp-3">{event.Description}</p>
                            </div>
                          )}
                        </div>
                        <button 
                          onClick={() => handleRegisterEvent(event)}
                          className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors font-medium"
                        >
                          Register Now
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {activePage === 'Status of Job Post' && (
              <div>
                <h2 className="text-3xl font-bold mb-6 text-gray-900">Status of Job Post</h2>
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Job Title</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Posted Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Applications</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {[
                        { id: 1, title: 'Senior Software Engineer', company: 'Tech Corp', location: 'Bangalore', date: '2024-01-15', applications: 45, status: 'Live' },
                        { id: 2, title: 'Data Analyst', company: 'Data Solutions Inc', location: 'Mumbai', date: '2024-02-01', applications: 32, status: 'Live' },
                        { id: 3, title: 'Product Manager', company: 'StartupXYZ', location: 'Hyderabad', date: '2024-01-10', applications: 18, status: 'Closed' },
                        { id: 4, title: 'DevOps Engineer', company: 'Cloud Services', location: 'Delhi', date: '2024-02-20', applications: 28, status: 'Live' }
                      ].map(job => (
                        <tr key={job.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{job.title}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{job.company}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{job.location}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{new Date(job.date).toLocaleDateString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{job.applications}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              job.status === 'Live' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {job.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Event Registration Modal */}
      {showRegistrationModal && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-900">Register for Event</h3>
              <button 
                onClick={() => {
                  setShowRegistrationModal(false)
                  setRegistrationForm({ name: '', dob: '', paymentAmount: '', paymentMethod: '' })
                  setSelectedEvent(null)
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <form onSubmit={submitRegistration} className="p-6 space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg mb-4">
                <h4 className="font-semibold text-gray-900 mb-2">{selectedEvent.Title}</h4>
                <p className="text-sm text-gray-600">{selectedEvent.EventType}</p>
                <p className="text-sm text-gray-600">📅 {new Date(selectedEvent.Date).toLocaleString()}</p>
                <p className="text-sm text-gray-600">📍 {selectedEvent.Venue}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={registrationForm.name}
                  onChange={(e) => setRegistrationForm({ ...registrationForm, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Birth <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={registrationForm.dob}
                  onChange={(e) => setRegistrationForm({ ...registrationForm, dob: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Registration Fee
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={registrationForm.paymentAmount}
                    onChange={(e) => setRegistrationForm({ ...registrationForm, paymentAmount: e.target.value })}
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Amount (if applicable)"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <select
                  value={registrationForm.paymentMethod}
                  onChange={(e) => setRegistrationForm({ ...registrationForm, paymentMethod: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select payment method</option>
                  <option value="credit-card">Credit Card</option>
                  <option value="debit-card">Debit Card</option>
                  <option value="upi">UPI</option>
                  <option value="net-banking">Net Banking</option>
                  <option value="cash">Cash</option>
                </select>
              </div>

              <div className="pt-4 border-t border-gray-200 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => {
                    setShowRegistrationModal(false)
                    setRegistrationForm({ name: '', dob: '', paymentAmount: '', paymentMethod: '' })
                    setSelectedEvent(null)
                  }}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
                >
                  Confirm Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function NavItem({ icon, label, active, onClick, hasDropdown }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
        active
          ? 'bg-gray-800 border-l-4 border-orange-500'
          : 'hover:bg-gray-800'
      }`}
    >
      <span className="text-xl">{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      {hasDropdown && <span className="text-sm">▼</span>}
    </button>
  )
}

function FormField({ label, isTextarea = false, index = 0 }) {
  const bgColor = index % 2 === 0 ? 'bg-blue-50' : 'bg-white'
  
  return (
    <div className={`${bgColor} p-4 rounded-lg`}>
      <label className="block text-sm font-medium mb-2 text-gray-900">{label}</label>
      {isTextarea ? (
        <textarea
          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
          rows="4"
        />
      ) : (
        <input
          type="text"
          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
        />
      )}
    </div>
  )
}


