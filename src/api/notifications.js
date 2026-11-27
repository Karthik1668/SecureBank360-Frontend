import api from './axios'

// GET /api/notifications (proxied to port 8082) -> list of notifications
export const getNotifications = () => api.get('/notifications').then((r) => r.data)

// GET /api/notifications/unread-count -> { unread: number }
export const getUnreadCount = () => api.get('/notifications/unread-count').then((r) => r.data)

// PUT /api/notifications/{id}/seen -> updated notification
export const markNotificationSeen = (id) =>
  api.put(`/notifications/${id}/seen`).then((r) => r.data)