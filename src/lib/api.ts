const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

interface ApiError {
  error: string;
}

async function handleResponse(response: Response) {
  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `API error: ${response.status}`);
  }
  return response.json();
}

export const api = {
  // Contest operations
  contests: {
    async list() {
      const response = await fetch(`${API_BASE_URL}/contests`);
      return handleResponse(response);
    },

    async create(data: any) {
      const response = await fetch(`${API_BASE_URL}/contests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },

    async get(id: string) {
      const response = await fetch(`${API_BASE_URL}/contests/${id}`);
      return handleResponse(response);
    },

    async update(id: string, data: any) {
      const response = await fetch(`${API_BASE_URL}/contests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },

    async delete(id: string) {
      const response = await fetch(`${API_BASE_URL}/contests/${id}`, {
        method: 'DELETE',
      });
      return handleResponse(response);
    },
  },
};