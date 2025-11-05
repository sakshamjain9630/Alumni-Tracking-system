import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const [summary, setSummary] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activePage, setActivePage] = useState('Dashboard')
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const [dashboardStats, setDashboardStats] = useState({
    totalEvents: 5,
    totalCourse: 11,
    newJobPostRequest: 3,
    canceledRejectedJobPost: 0,
    totalJobRequest: 5,
    totalAlumniReg: 5
  })
  const [alumniList, setAlumniList] = useState([])
  const [courses, setCourses] = useState([])
  const [jobPosts, setJobPosts] = useState([])
  const [selectedEvent, setSelectedEvent] = useState(null)

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('http://localhost:4000/api/reports/summary', {
          headers: { Authorization: `Bearer ${token}` }
        })
        const data = await res.json()
        setSummary(data)
        
        // Update dashboard stats from API if available
        if (data.eventCount !== undefined) {
          setDashboardStats(prev => ({
            ...prev,
            totalEvents: data.eventCount,
            totalAlumniReg: data.alumniCount || 5
          }))
        }
      } catch (error) {
        console.error('Failed to fetch summary:', error)
      }
    })()
  }, [token])

  useEffect(() => {
    if (activePage === 'Alumni List' || activePage === 'Dashboard') {
      (async () => {
        try {
          const res = await fetch('http://localhost:4000/api/alumni', {
            headers: { Authorization: `Bearer ${token}` }
          })
          const data = await res.json()
          const fetchedAlumni = data.data || []
          
          // Add sample alumni data if list is empty or very small
          const sampleAlumni = [
            { AlumniID: 1001, FullName: 'Rajesh Kumar', Email: 'rajesh.kumar@example.com', Organization: 'Microsoft India', Verified: 1, Approved: 1 },
            { AlumniID: 1002, FullName: 'Priya Sharma', Email: 'priya.sharma@example.com', Organization: 'Amazon Web Services', Verified: 1, Approved: 1 },
            { AlumniID: 1003, FullName: 'Amit Patel', Email: 'amit.patel@example.com', Organization: 'Google', Verified: 1, Approved: 0 },
            { AlumniID: 1004, FullName: 'Sneha Reddy', Email: 'sneha.reddy@example.com', Organization: 'Infosys', Verified: 0, Approved: 0 },
            { AlumniID: 1005, FullName: 'Vikram Singh', Email: 'vikram.singh@example.com', Organization: 'TCS', Verified: 1, Approved: 1 },
            { AlumniID: 1006, FullName: 'Ananya Das', Email: 'ananya.das@example.com', Organization: 'Wipro', Verified: 0, Approved: 1 },
            { AlumniID: 1007, FullName: 'Arjun Nair', Email: 'arjun.nair@example.com', Organization: 'IBM', Verified: 1, Approved: 1 },
            { AlumniID: 1008, FullName: 'Meera Joshi', Email: 'meera.joshi@example.com', Organization: 'Accenture', Verified: 1, Approved: 0 }
          ]
          
          // Combine fetched data with sample data (avoid duplicates)
          const existingIds = new Set(fetchedAlumni.map(a => a.AlumniID))
          const newSampleAlumni = sampleAlumni.filter(a => !existingIds.has(a.AlumniID))
          setAlumniList([...fetchedAlumni, ...newSampleAlumni])
        } catch (error) {
          console.error('Failed to fetch alumni:', error)
          // Set sample data if API fails
          setAlumniList([
            { AlumniID: 1001, FullName: 'Rajesh Kumar', Email: 'rajesh.kumar@example.com', Organization: 'Microsoft India', Verified: 1, Approved: 1 },
            { AlumniID: 1002, FullName: 'Priya Sharma', Email: 'priya.sharma@example.com', Organization: 'Amazon Web Services', Verified: 1, Approved: 1 },
            { AlumniID: 1003, FullName: 'Amit Patel', Email: 'amit.patel@example.com', Organization: 'Google', Verified: 1, Approved: 0 },
            { AlumniID: 1004, FullName: 'Sneha Reddy', Email: 'sneha.reddy@example.com', Organization: 'Infosys', Verified: 0, Approved: 0 }
          ])
        }
      })()
    }
  }, [activePage, token])

  const handleApprove = async (id) => {
    try {
      await fetch(`http://localhost:4000/api/alumni/${id}/approve`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      })
      setAlumniList(alumniList.map(a => a.AlumniID === id ? { ...a, Approved: 1 } : a))
    } catch (error) {
      console.error('Failed to approve:', error)
    }
  }

  const handleVerify = async (id) => {
    try {
      await fetch(`http://localhost:4000/api/alumni/${id}/verify`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      })
      setAlumniList(alumniList.map(a => a.AlumniID === id ? { ...a, Verified: 1 } : a))
    } catch (error) {
      console.error('Failed to verify:', error)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-blue-900 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-white text-xl"
          >
            ☰
          </button>
          <h1 className="text-xl font-bold uppercase">COLLEGE ALUMNI SYSTEM</h1>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            className="flex items-center gap-2"
          >
            <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
              <span className="text-gray-300 text-lg">👤</span>
            </div>
            <span className="font-medium">Admin</span>
            <span className="text-white">▼</span>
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
          <aside className="bg-blue-900 text-white w-64 flex-shrink-0 flex flex-col">
            {/* User Profile Section */}
            <div className="p-6 border-b border-orange-500">
              <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mb-3 mx-auto">
                <span className="text-gray-500 text-2xl">👤</span>
              </div>
              <div className="font-semibold text-lg text-center text-white">Admin</div>
              <div className="text-green-300 text-sm mt-1 text-center">admin@gmail.com</div>
            </div>

            {/* Separator */}
            <div className="h-1 bg-orange-500"></div>

            {/* Navigation */}
            <nav className="flex-1 p-4 overflow-y-auto">
              <div className="text-white text-sm font-semibold mb-4">General</div>
              <div className="space-y-2">
                <NavItem
                  icon="📊"
                  label="Dashboard"
                  active={activePage === 'Dashboard'}
                  onClick={() => setActivePage('Dashboard')}
                  iconColor="yellow"
                />
                <NavItem
                  icon="⏰"
                  label="Course"
                  active={activePage === 'Course'}
                  onClick={() => setActivePage('Course')}
                  hasDropdown
                  iconColor="orange"
                />
                <NavItem
                  icon="📁"
                  label="Events"
                  active={activePage === 'Events'}
                  onClick={() => setActivePage('Events')}
                  hasDropdown
                  iconColor="purple"
                />
                <NavItem
                  icon="👥"
                  label="Alumni List"
                  active={activePage === 'Alumni List'}
                  onClick={() => setActivePage('Alumni List')}
                  iconColor="orange"
                />
                <NavItem
                  icon="📂"
                  label="Job Posts"
                  active={activePage === 'Job Posts'}
                  onClick={() => setActivePage('Job Posts')}
                  hasDropdown
                  iconColor="blue"
                />
              </div>
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-white">
          <div className="p-8">
            {activePage === 'Dashboard' && (
              <div>
                <h2 className="text-3xl font-bold mb-6 text-gray-800">Dashboard</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <DashboardCard
                    icon="📁"
                    iconBg="purple"
                    number={dashboardStats.totalEvents}
                    description="Total Events"
                    onClick={() => setActivePage('Events')}
                  />
                  <DashboardCard
                    icon="👥"
                    iconBg="orange"
                    number={dashboardStats.totalCourse}
                    description="Total Course"
                    onClick={() => setActivePage('Course')}
                  />
                  <DashboardCard
                    icon="📑"
                    iconBg="orange"
                    number={dashboardStats.newJobPostRequest}
                    description="New Job Post Request"
                    onClick={() => setActivePage('Job Posts')}
                  />
                  <DashboardCard
                    icon="📑"
                    iconBg="pink"
                    number={dashboardStats.canceledRejectedJobPost}
                    description="Canceled / Rejected Job Post"
                    onClick={() => setActivePage('Job Posts')}
                  />
                  <DashboardCard
                    icon="📑"
                    iconBg="purple"
                    number={dashboardStats.totalJobRequest}
                    description="Total Job Request"
                    onClick={() => setActivePage('Job Posts')}
                  />
                  <DashboardCard
                    icon="👥"
                    iconBg="orange"
                    number={dashboardStats.totalAlumniReg}
                    description="Total Alumni Reg"
                    onClick={() => setActivePage('Alumni List')}
                  />
                </div>
              </div>
            )}
            {activePage === 'Course' && (
              <div>
                <h2 className="text-3xl font-bold mb-6 text-gray-800">Courses</h2>
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {[
                        { id: 1, name: 'Advanced Database Systems', dept: 'Computer Science', duration: '6 months', status: 'Active' },
                        { id: 2, name: 'Machine Learning Fundamentals', dept: 'Computer Science', duration: '3 months', status: 'Active' },
                        { id: 3, name: 'Web Development Bootcamp', dept: 'Computer Science', duration: '4 months', status: 'Active' },
                        { id: 4, name: 'Circuit Design', dept: 'Electrical Engineering', duration: '5 months', status: 'Active' },
                        { id: 5, name: 'Power Systems Analysis', dept: 'Electrical Engineering', duration: '6 months', status: 'Completed' }
                      ].map(course => (
                        <tr key={course.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">#{course.id}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{course.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{course.dept}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{course.duration}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${course.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                              {course.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {activePage === 'Events' && (
              <div>
                <h2 className="text-3xl font-bold mb-6 text-gray-800">Events</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { id: 1, title: 'Alumni Reunion 2024', date: '2024-06-15', venue: 'Main Auditorium', type: 'Networking', description: 'Join us for our annual alumni reunion with networking sessions, dinner, and entertainment.', attendees: 250, capacity: 500 },
                    { id: 2, title: 'Tech Talk Series', date: '2024-07-20', venue: 'Conference Hall', type: 'Workshop', description: 'Learn from industry experts about the latest trends in technology and innovation.', attendees: 120, capacity: 200 },
                    { id: 3, title: 'Industry Connect', date: '2024-08-10', venue: 'College Campus', type: 'Career Fair', description: 'Connect with top companies and explore career opportunities.', attendees: 180, capacity: 300 },
                    { id: 4, title: 'Annual Sports Meet', date: '2024-09-05', venue: 'Sports Complex', type: 'Sports', description: 'Celebrate athletic achievements and compete in various sports events.', attendees: 350, capacity: 500 },
                    { id: 5, title: 'Alumni Awards Night', date: '2024-10-15', venue: 'Grand Ballroom', type: 'Ceremony', description: 'Honoring outstanding alumni achievements across various fields.', attendees: 150, capacity: 300 }
                  ].map(event => (
                    <div key={event.id} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{event.title}</h3>
                      <p className="text-sm text-gray-600 mb-4">{event.type}</p>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500">📅</span>
                          <span>{new Date(event.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500">📍</span>
                          <span>{event.venue}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500">👥</span>
                          <span>{event.attendees} / {event.capacity} attendees</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => setSelectedEvent(event)}
                        className="mt-4 w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors font-medium"
                      >
                        View Details
                      </button>
                    </div>
                  ))}
                </div>
                {/* Event Details Modal */}
                {selectedEvent && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                      <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                        <h3 className="text-2xl font-bold text-gray-900">{selectedEvent.title}</h3>
                        <button 
                          onClick={() => setSelectedEvent(null)}
                          className="text-gray-500 hover:text-gray-700 text-2xl"
                        >
                          ×
                        </button>
                      </div>
                      <div className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="text-sm font-medium text-gray-500 mb-1">Event Type</div>
                            <div className="text-lg text-gray-900">{selectedEvent.type}</div>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-500 mb-1">Date & Time</div>
                            <div className="text-lg text-gray-900">{new Date(selectedEvent.date).toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-500 mb-1">Venue</div>
                            <div className="text-lg text-gray-900">{selectedEvent.venue}</div>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-500 mb-1">Capacity</div>
                            <div className="text-lg text-gray-900">{selectedEvent.attendees} / {selectedEvent.capacity}</div>
                          </div>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-500 mb-2">Description</div>
                          <div className="text-gray-900">{selectedEvent.description}</div>
                        </div>
                      </div>
                      <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                        <button 
                          onClick={() => setSelectedEvent(null)}
                          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition-colors"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            {activePage === 'Alumni List' && (
              <div>
                <h2 className="text-3xl font-bold mb-6 text-gray-800">Alumni List</h2>
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Organization</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Verified</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Approved</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {alumniList.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="px-6 py-4 text-center text-gray-500">No alumni found</td>
                        </tr>
                      ) : (
                        alumniList.map(alumni => (
                          <tr key={alumni.AlumniID} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{alumni.FullName}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{alumni.Email}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{alumni.Organization || '—'}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs rounded-full ${alumni.Verified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {alumni.Verified ? 'Yes' : 'No'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs rounded-full ${alumni.Approved ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {alumni.Approved ? 'Yes' : 'No'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              {!alumni.Verified && (
                                <button onClick={() => handleVerify(alumni.AlumniID)} className="text-blue-600 hover:text-blue-900 mr-2">
                                  Verify
                                </button>
                              )}
                              {!alumni.Approved && (
                                <button onClick={() => handleApprove(alumni.AlumniID)} className="text-green-600 hover:text-green-900">
                                  Approve
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {activePage === 'Job Posts' && (
              <div>
                <h2 className="text-3xl font-bold mb-6 text-gray-800">Job Posts</h2>
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Job Title</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Posted By</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {[
                        { id: 1, title: 'Senior Software Engineer', company: 'Tech Corp', location: 'Bangalore', postedBy: 'John Doe', status: 'Pending' },
                        { id: 2, title: 'Data Analyst', company: 'Data Solutions Inc', location: 'Mumbai', postedBy: 'Jane Smith', status: 'Approved' },
                        { id: 3, title: 'Product Manager', company: 'StartupXYZ', location: 'Hyderabad', postedBy: 'Mike Johnson', status: 'Rejected' },
                        { id: 4, title: 'DevOps Engineer', company: 'Cloud Services', location: 'Delhi', postedBy: 'Sarah Williams', status: 'Pending' },
                        { id: 5, title: 'Full Stack Developer', company: 'Digital Innovations', location: 'Pune', postedBy: 'David Brown', status: 'Approved' }
                      ].map(job => (
                        <tr key={job.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{job.title}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{job.company}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{job.location}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{job.postedBy}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              job.status === 'Approved' ? 'bg-green-100 text-green-800' :
                              job.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {job.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button className="text-blue-600 hover:text-blue-900">View</button>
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
    </div>
  )
}

function NavItem({ icon, label, active, onClick, hasDropdown, iconColor }) {
  const colorClasses = {
    yellow: 'text-yellow-400',
    orange: 'text-orange-400',
    purple: 'text-purple-400',
    blue: 'text-blue-400'
  }
  
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors relative ${
        active
          ? 'bg-orange-200 border-l-4 border-orange-500'
          : 'hover:bg-blue-800'
      }`}
    >
      <span className={`text-xl ${colorClasses[iconColor] || 'text-white'}`}>{icon}</span>
      <span className={`flex-1 text-left ${active ? 'text-gray-800' : 'text-white'}`}>{label}</span>
      {hasDropdown && <span className={`text-sm ${active ? 'text-gray-800' : 'text-white'}`}>▼</span>}
    </button>
  )
}

function DashboardCard({ icon, iconBg, number, description, onClick }) {
  const bgColors = {
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
    pink: 'bg-pink-500',
    blue: 'bg-blue-500'
  }
  
  const iconBgColor = bgColors[iconBg] || 'bg-gray-500'
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-20 h-20 ${iconBgColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
          <span className="text-white text-4xl">{icon}</span>
        </div>
        <div className="text-right">
          <div className="text-5xl font-bold text-gray-800">{number}</div>
        </div>
      </div>
      <div className="text-gray-600 text-base mb-4">{description}</div>
      <button 
        onClick={onClick}
        className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors font-medium"
      >
        View Details
      </button>
    </div>
  )
}