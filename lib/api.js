import { getAccessToken } from './supabase';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

/**
 * Generic API request helper with auth headers
 */
async function apiRequest(endpoint, options = {}) {
  const token = await getAccessToken();

  const headers = {
    ...(options.body && { 'Content-Type': 'application/json' }),
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.error || data.message || 'API request failed');
    error.code = data.code || null;
    error.details = data.details || null;
    error.statusCode = response.status;
    throw error;
  }

  return data;
}

// ============= AUTH / PROFILE =============

export async function getMyProfile() {
  return apiRequest('/api/profiles/me');
}

export async function updateMyProfile(updates) {
  return apiRequest('/api/profiles/me', {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

// ============= ADD YOUR API CALLS HERE =============
// Example:
// export async function getItems() {
//   return apiRequest('/api/items');
// }
//
// export async function createItem(data) {
//   return apiRequest('/api/items', {
//     method: 'POST',
//     body: JSON.stringify(data),
//   });
// }
