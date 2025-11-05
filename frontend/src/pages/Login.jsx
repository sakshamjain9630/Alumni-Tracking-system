import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('jondoe12@gmail.com')
  const [password, setPassword] = useState('')
  const [userType, setUserType] = useState('Student')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  // Registration form fields
  const [name, setName] = useState('')
  const [dob, setDob] = useState('')
  const [department, setDepartment] = useState('')
  const [branch, setBranch] = useState('')
  const [passingYear, setPassingYear] = useState('')
  const [registerEmail, setRegisterEmail] = useState('')
  const [registerPassword, setRegisterPassword] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [showRegisterPassword, setShowRegisterPassword] = useState(false)
  
  // Dropdown options
  const [departments, setDepartments] = useState([])
  const [batches, setBatches] = useState([])

  useEffect(() => {
    // Fetch departments and batches for registration
    if (!isLogin) {
      fetchDepartments()
    }
  }, [isLogin])

  useEffect(() => {
    // Fetch batches when department changes
    if (department) {
      fetchBatches(department)
    } else {
      setBatches([])
    }
  }, [department])

  const fetchDepartments = async () => {
    try {
      // Try to fetch without auth first, if that fails we'll handle it
      const res = await fetch('http://localhost:4000/api/departments', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      if (res.ok) {
        const data = await res.json()
        setDepartments(data)
      } else {
        // If auth fails, use mock data or show error
        console.warn('Could not fetch departments. Please ensure backend allows public access or add departments manually.')
        setDepartments([
          { DeptID: 1, DeptName: 'Computer Science' },
          { DeptID: 2, DeptName: 'Electrical Engineering' },
          { DeptID: 3, DeptName: 'Mechanical Engineering' }
        ])
      }
    } catch (err) {
      console.error('Error fetching departments:', err)
      // Fallback mock data
      setDepartments([
        { DeptID: 1, DeptName: 'Computer Science' },
        { DeptID: 2, DeptName: 'Electrical Engineering' },
        { DeptID: 3, DeptName: 'Mechanical Engineering' }
      ])
    }
  }

  const fetchBatches = async (deptId) => {
    try {
      const res = await fetch('http://localhost:4000/api/batches', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      if (res.ok) {
        const data = await res.json()
        // Filter batches by department
        const filteredBatches = data.filter(batch => batch.DeptID === parseInt(deptId))
        setBatches(filteredBatches)
      } else {
        // Mock batches based on department
        const currentYear = new Date().getFullYear()
        const mockBatches = []
        for (let i = 0; i < 10; i++) {
          const year = currentYear - i
          mockBatches.push({
            BatchID: i + 1,
            DeptID: parseInt(deptId),
            StartYear: year - 4,
            EndYear: year
          })
        }
        setBatches(mockBatches)
      }
    } catch (err) {
      console.error('Error fetching batches:', err)
      const currentYear = new Date().getFullYear()
      const mockBatches = []
      for (let i = 0; i < 10; i++) {
        const year = currentYear - i
        mockBatches.push({
          BatchID: i + 1,
          DeptID: parseInt(deptId),
          StartYear: year - 4,
          EndYear: year
        })
      }
      setBatches(mockBatches)
    }
  }

  const submitLogin = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      const res = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      if (!res.ok) throw new Error('Login failed')
      const data = await res.json()
      localStorage.setItem('token', data.token)
      localStorage.setItem('role', data.role)
      if (data.role === 'Admin') navigate('/admin')
      else navigate('/alumni')
    } catch (err) {
      setError(err.message)
    }
  }

  const submitRegister = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      const res = await fetch('http://localhost:4000/api/auth/alumni/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: name,
          email: registerEmail,
          password: registerPassword,
          deptId: parseInt(department),
          batchId: parseInt(passingYear),
          dob: dob || null,
          linkedin: linkedin || null
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Registration failed')
      setSuccess('Registration successful! Awaiting verification and approval.')
      // Clear form
      setName('')
      setDob('')
      setDepartment('')
      setBranch('')
      setPassingYear('')
      setRegisterEmail('')
      setRegisterPassword('')
      setLinkedin('')
      // Optionally switch to login after 3 seconds
      setTimeout(() => {
        setIsLogin(true)
        setSuccess('')
      }, 3000)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Left Side - Educational Graphics Background */}
      <div className="hidden lg:flex lg:w-1/2 bg-gray-200 relative overflow-hidden">
        <div className="absolute inset-0 flex flex-col justify-center items-center p-12">
          <div className="grid grid-cols-3 gap-8 opacity-30">
            {/* Educational Icons */}
            <div className="text-6xl">📚</div>
            <div className="text-6xl">🎒</div>
            <div className="text-6xl">⏰</div>
            <div className="text-6xl">🔍</div>
            <div className="text-6xl">📖</div>
            <div className="text-6xl">✈️</div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-8xl opacity-20">⭐</div>
          </div>
        </div>
      </div>

      {/* Right Side - Login/Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative overflow-y-auto">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 space-y-6 relative">
          {/* 3D Character - Right Edge */}
          <div className="absolute -right-8 top-1/2 -translate-y-1/2 hidden lg:block">
            <div className="text-6xl">👩‍🏫</div>
          </div>

          {/* Login/Register Toggle */}
          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true)
                setError('')
                setSuccess('')
              }}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                isLogin
                  ? 'bg-purple-600 text-white'
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false)
                setError('')
                setSuccess('')
              }}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                !isLogin
                  ? 'bg-purple-600 text-white'
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              Register
            </button>
          </div>

          {/* User Type Toggle (only for login) */}
          {isLogin && (
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => setUserType('Student')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                  userType === 'Student'
                    ? 'bg-purple-600 text-white'
                    : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Alumni
              </button>
              <button
                type="button"
                onClick={() => setUserType('Teacher')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                  userType === 'Teacher'
                    ? 'bg-purple-600 text-white'
                    : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Admin
              </button>
            </div>
          )}

          {/* Title */}
          <h1 className="text-3xl font-bold text-center text-purple-600 uppercase">
            {isLogin ? 'Log In' : 'Register'}
          </h1>

          {error && <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded">{error}</div>}
          {success && <div className="text-green-600 text-sm text-center bg-green-50 p-3 rounded">{success}</div>}

          {isLogin ? (
            <form onSubmit={submitLogin} className="space-y-6">
              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium mb-2">Email Address</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  type="email"
                  placeholder="jondoe12@gmail.com"
                />
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <div className="relative">
                  <input
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    type={showPassword ? 'text' : 'password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              {/* Forgot Password Link */}
              <div className="text-left">
                <a href="#" className="text-sm text-purple-600 hover:underline">Forgot Password?</a>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                className="w-full bg-purple-600 text-white rounded-lg py-3 font-medium hover:bg-purple-700 transition-colors"
              >
                Log in
              </button>
            </form>
          ) : (
            <form onSubmit={submitRegister} className="space-y-4">
              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium mb-2">Full Name</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  type="text"
                  placeholder="John Doe"
                />
              </div>

              {/* Date of Birth Field */}
              <div>
                <label className="block text-sm font-medium mb-2">Date of Birth</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={dob}
                  onChange={e => setDob(e.target.value)}
                  type="date"
                />
              </div>

              {/* Department Field */}
              <div>
                <label className="block text-sm font-medium mb-2">Department</label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept.DeptID} value={dept.DeptID}>
                      {dept.DeptName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Branch Field */}
              <div>
                <label className="block text-sm font-medium mb-2">Branch</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={branch}
                  onChange={e => setBranch(e.target.value)}
                  type="text"
                  placeholder="Enter branch (optional)"
                />
              </div>

              {/* Passing Year Field */}
              <div>
                <label className="block text-sm font-medium mb-2">Passing Year</label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                  value={passingYear}
                  onChange={e => setPassingYear(e.target.value)}
                  required
                  disabled={!department}
                >
                  <option value="">{department ? 'Select Passing Year' : 'Select Department First'}</option>
                  {batches.map(batch => (
                    <option key={batch.BatchID} value={batch.BatchID}>
                      {batch.EndYear} (Batch: {batch.StartYear} - {batch.EndYear})
                    </option>
                  ))}
                </select>
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium mb-2">Email Address</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={registerEmail}
                  onChange={e => setRegisterEmail(e.target.value)}
                  required
                  type="email"
                  placeholder="john.doe@example.com"
                />
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <div className="relative">
                  <input
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    value={registerPassword}
                    onChange={e => setRegisterPassword(e.target.value)}
                    required
                    type={showRegisterPassword ? 'text' : 'password'}
                    placeholder="Minimum 8 characters"
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showRegisterPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Password must be at least 8 characters</p>
              </div>

              {/* LinkedIn Field */}
              <div>
                <label className="block text-sm font-medium mb-2">LinkedIn Profile</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={linkedin}
                  onChange={e => setLinkedin(e.target.value)}
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>

              {/* Register Button */}
              <button
                type="submit"
                className="w-full bg-purple-600 text-white rounded-lg py-3 font-medium hover:bg-purple-700 transition-colors"
              >
                Register
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}


