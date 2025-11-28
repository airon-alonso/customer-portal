'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

interface Customer {
  id: string;
  email: string;
  name: string;
}

interface Booking {
  id: string;
  job_number: string;
  status: string;
  description: string;
  scheduled_date: string;
  address: string;
  source: string;
}

interface Attachment {
  id: string;
  filename: string;
  file_type: string;
  file_url: string;
}

interface Message {
  id: string;
  sender_type: string;
  sender_name: string;
  content: string;
  created_at: string;
}

export default function BookingDetailPage() {
  const params = useParams();
  const bookingId = params.id as string;
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        // Verify session
        const sessionResult = await api.verifySession();
        if (!sessionResult.valid) {
          router.push('/');
          return;
        }
        setCustomer(sessionResult.customer);

        // Load booking details
        const bookingResult = await api.getBooking(bookingId);
        setBooking(bookingResult.booking);

        // Load attachments
        const attachmentsResult = await api.getAttachments(bookingId);
        setAttachments(attachmentsResult.attachments);

        // Load messages
        const messagesResult = await api.getMessages(bookingId);
        setMessages(messagesResult.messages);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load booking');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [bookingId, router]);

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const result = await api.sendMessage(bookingId, newMessage.trim());
      setMessages([...messages, result.message]);
      setNewMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleLogout = async () => {
    await api.logout();
    router.push('/');
  };

  const getStatusClass = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower === 'confirmed' || statusLower === 'quote accepted') {
      return 'status-confirmed';
    }
    if (statusLower === 'completed' || statusLower === 'work done') {
      return 'status-completed';
    }
    return 'status-pending';
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'TBD';
    try {
      return new Date(dateStr).toLocaleDateString('en-AU', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const formatTime = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleTimeString('en-AU', {
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType?.includes('pdf')) return '📄';
    if (fileType?.includes('image')) return '🖼️';
    if (fileType?.includes('word') || fileType?.includes('doc')) return '📝';
    return '📎';
  };

  if (loading) {
    return (
      <div>
        <div className="header">
          <div className="header-content">
            <h1>Customer Portal</h1>
          </div>
        </div>
        <div className="container">
          <div className="loading">Loading booking details...</div>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div>
        <div className="header">
          <div className="header-content">
            <h1>Customer Portal</h1>
          </div>
        </div>
        <div className="container">
          <div className="error">Booking not found</div>
          <Link href="/dashboard" className="back-link">
            ← Back to bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <h1>Customer Portal</h1>
          <div className="header-user">
            <span>Welcome, {customer?.name}</span>
            <button className="btn btn-secondary" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        <Link href="/dashboard" className="back-link">
          ← Back to bookings
        </Link>

        {error && <div className="error">{error}</div>}

        {/* Booking Details */}
        <div className="card">
          <div className="section-header">
            <h2>{booking.job_number} - {booking.description}</h2>
            <span className={`status-badge ${getStatusClass(booking.status)}`}>
              {booking.status}
            </span>
          </div>

          <div style={{ marginTop: '16px' }}>
            <p><strong>Scheduled Date:</strong> {formatDate(booking.scheduled_date)}</p>
            <p style={{ marginTop: '8px' }}><strong>Address:</strong> {booking.address}</p>
          </div>
        </div>

        {/* Attachments */}
        <div className="card">
          <div className="section-header">
            <h2>Attachments</h2>
          </div>

          {attachments.length === 0 ? (
            <p style={{ color: '#666' }}>No attachments for this booking.</p>
          ) : (
            <div className="attachments-list">
              {attachments.map((attachment) => (
                <div key={attachment.id} className="attachment-item">
                  <span className="attachment-icon">{getFileIcon(attachment.file_type)}</span>
                  <span className="attachment-name">{attachment.filename}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="card">
          <div className="section-header">
            <h2>Messages</h2>
          </div>

          <div className="messages-container">
            {messages.length === 0 ? (
              <p style={{ color: '#666', textAlign: 'center' }}>
                No messages yet. Start a conversation below.
              </p>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`message message-${message.sender_type}`}
                >
                  <div className="message-sender">{message.sender_name}</div>
                  <div className="message-content">{message.content}</div>
                  <div className="message-time">{formatTime(message.created_at)}</div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="send-message-form">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              disabled={sending}
            />
            <button type="submit" className="btn btn-primary" disabled={sending || !newMessage.trim()}>
              {sending ? 'Sending...' : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
