const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Auth
  login: async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    return data;
  },

  register: async (userData) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    return data;
  },

  getMe: async () => {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return null;
      }
      throw new Error(data.error || 'Failed to fetch user');
    }
    return data;
  },

  // Assignments
  getAssignments: async (role) => {
    const endpoint = role === 'teacher' || role === 'lecturer' ? '/assignments/lecturer' : '/assignments/student';
    const res = await fetch(`${API_URL}${endpoint}`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch assignments');
    return data;
  },

  createAssignment: async (assignmentData) => {
    const res = await fetch(`${API_URL}/assignments/create`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(assignmentData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create assignment');
    return data;
  },

  createAssignmentWithFiles: async (formData) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/assignments/create`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // Content-Type should not be set manually for FormData
      },
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create assignment');
    return data;
  },

  // Announcements
  getAnnouncements: async (role) => {
    const endpoint = role === 'teacher' || role === 'lecturer' ? '/announcements/lecturer' : '/announcements';
    const res = await fetch(`${API_URL}${endpoint}`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch announcements');
    return data;
  },

  createAnnouncement: async (announcementData) => {
    const res = await fetch(`${API_URL}/announcements/create`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(announcementData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create announcement');
    return data;
  },

  // Schedules
  getSchedules: async (role) => {
    const endpoint = role === 'teacher' || role === 'lecturer' ? '/schedules/lecturer' : '/schedules/student';
    const res = await fetch(`${API_URL}${endpoint}`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch schedules');
    return data;
  },

  createSchedule: async (scheduleData) => {
    const res = await fetch(`${API_URL}/schedules/create`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(scheduleData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create schedule');
    return data;
  },

  // Events
  getEvents: async () => {
    const res = await fetch(`${API_URL}/events`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch events');
    return data;
  },

  createEvent: async (eventData) => {
    const res = await fetch(`${API_URL}/events/create`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(eventData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create event');
    return data;
  },

  // Notifications
  getNotifications: async () => {
    const res = await fetch(`${API_URL}/notifications`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch notifications');
    return data;
  },

  getUnreadCount: async () => {
    const res = await fetch(`${API_URL}/notifications/unread-count`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch unread count');
    return data;
  },

  markNotificationRead: async (id) => {
    const res = await fetch(`${API_URL}/notifications/${id}/read`, {
      method: 'PUT',
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to mark notification as read');
    return data;
  },

  // Notes
  getNotes: async (role) => {
    const endpoint = role === 'teacher' || role === 'lecturer' ? '/notes/lecturer' : '/notes/student';
    const res = await fetch(`${API_URL}${endpoint}`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch notes');
    return data;
  },

  createNote: async (noteData) => {
    const res = await fetch(`${API_URL}/notes/create`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(noteData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create note');
    return data;
  },

  // AI Chat
  chat: async (message) => {
    const res = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ message }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'AI Chat failed');
    return data;
  },

  // Reports
  generateReport: async () => {
    const res = await fetch(`${API_URL}/reports/generate`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Report generation failed');
    return data;
  },
};
