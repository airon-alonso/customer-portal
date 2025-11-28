'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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

export default function DashboardPage() {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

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

        // Load bookings
        const bookingsResult = await api.getBookings();
        setBookings(bookingsResult.bookings);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [router]);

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

  if (loading) {
    return (
      <div>
        <div className="header">
          <div className="header-content">
            <h1>Customer Portal</h1>
          </div>
        </div>
        <div className="container">
          <div className="loading">Loading your bookings...</div>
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
        {error && <div className="error">{error}</div>}

        <div className="section-header">
          <h2>Your Bookings</h2>
        </div>

        {bookings.length === 0 ? (
          <div className="card">
            <p>No bookings found.</p>
          </div>
        ) : (
          <div className="booking-list">
            {bookings.map((booking) => (
              <Link href={`/booking/${booking.id}`} key={booking.id}>
                <div className="booking-item">
                  <div className="booking-info">
                    <h3>{booking.job_number} - {booking.description}</h3>
                    <p>
                      {formatDate(booking.scheduled_date)} | {booking.address}
                    </p>
                  </div>
                  <span className={`status-badge ${getStatusClass(booking.status)}`}>
                    {booking.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
