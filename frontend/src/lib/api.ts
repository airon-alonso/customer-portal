const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

class ApiClient {
  private sessionId: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.sessionId = localStorage.getItem('sessionId');
    }
  }

  setSession(sessionId: string | null) {
    this.sessionId = sessionId;
    if (typeof window !== 'undefined') {
      if (sessionId) {
        localStorage.setItem('sessionId', sessionId);
      } else {
        localStorage.removeItem('sessionId');
      }
    }
  }

  getSession() {
    return this.sessionId;
  }

  private async fetch(endpoint: string, options: RequestInit = {}) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.sessionId) {
      headers['x-session-id'] = this.sessionId;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  // Auth
  async login(email: string, phone: string) {
    const data = await this.fetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, phone }),
    });
    this.setSession(data.sessionId);
    return data;
  }

  async logout() {
    await this.fetch('/auth/logout', { method: 'POST' });
    this.setSession(null);
  }

  async verifySession() {
    try {
      const data = await this.fetch('/auth/verify');
      return data;
    } catch {
      this.setSession(null);
      return { valid: false };
    }
  }

  // Bookings
  async getBookings() {
    return this.fetch('/bookings');
  }

  async getBooking(id: string) {
    return this.fetch(`/bookings/${id}`);
  }

  async getAttachments(bookingId: string) {
    return this.fetch(`/bookings/${bookingId}/attachments`);
  }

  // Messages
  async getMessages(bookingId: string) {
    return this.fetch(`/messages/booking/${bookingId}`);
  }

  async sendMessage(bookingId: string, content: string) {
    return this.fetch(`/messages/booking/${bookingId}`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  }

  // Health check
  async healthCheck() {
    return this.fetch('/health');
  }
}

export const api = new ApiClient();
