'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';

interface UserEvent {
  id: number;
  title: string;
  event_date: string;
  venue: string;
  city: string;
  is_free: boolean;
  ticket_price: number;
  created_at: string;
}

interface UserRSVP {
  id: number;
  status: string;
  created_at: string;
  event: {
    id: number;
    title: string;
    event_date: string;
    venue: string;
    city: string;
  };
}

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [userEvents, setUserEvents] = useState<UserEvent[]>([]);
  const [userRsvps, setUserRsvps] = useState<UserRSVP[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'events' | 'rsvps'>('events');

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      
      // Fetch user's events
      const eventsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/events/my-events`, {
        credentials: 'include'
      });
      
      if (eventsResponse.ok) {
        const events = await eventsResponse.json();
        setUserEvents(events);
      }

      // Fetch user's RSVPs
      const rsvpsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/my-rsvps`, {
        credentials: 'include'
      });
      
      if (rsvpsResponse.ok) {
        const rsvps = await rsvpsResponse.json();
        setUserRsvps(rsvps);
      }
    } catch (err) {
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-black text-white p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Profile</h1>
          <div className="bg-red-900 border border-red-500 text-red-200 px-4 py-3 rounded">
            Please log in to view your profile
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Profile</h1>
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-green mx-auto mb-4"></div>
            <p className="text-gray-300">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Profile</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Logout
          </button>
        </div>

        {/* User Info */}
        <div className="bg-black border-2 border-neon-green p-6 rounded-lg mb-6">
          <h2 className="text-xl font-bold text-neon-green mb-4">User Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-gray-400 text-sm">Username</label>
              <p className="text-white font-bold">{user.username}</p>
            </div>
            <div>
              <label className="text-gray-400 text-sm">Email</label>
              <p className="text-white">{user.email}</p>
            </div>
            <div>
              <label className="text-gray-400 text-sm">Member Since</label>
              <p className="text-white">
                {new Date(user.created_at).toLocaleDateString()}
              </p>
            </div>
            <div>
              <label className="text-gray-400 text-sm">Status</label>
              <p className="text-neon-green font-bold">
                {user.is_active ? 'Active' : 'Inactive'}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('events')}
            className={`px-4 py-2 rounded font-bold transition-colors ${
              activeTab === 'events'
                ? 'bg-neon-green text-black'
                : 'bg-gray-700 text-white hover:bg-gray-600'
            }`}
          >
            My Events ({userEvents.length})
          </button>
          <button
            onClick={() => setActiveTab('rsvps')}
            className={`px-4 py-2 rounded font-bold transition-colors ${
              activeTab === 'rsvps'
                ? 'bg-neon-green text-black'
                : 'bg-gray-700 text-white hover:bg-gray-600'
            }`}
          >
            My RSVPs ({userRsvps.length})
          </button>
        </div>

        {/* Content */}
        {activeTab === 'events' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-neon-pink">Events I Created</h3>
            {userEvents.length === 0 ? (
              <div className="bg-black border-2 border-gray-700 p-8 rounded-lg text-center">
                <p className="text-gray-400 mb-4">You haven't created any events yet</p>
                <a
                  href="/events/create"
                  className="inline-block px-6 py-3 bg-neon-green text-black font-bold rounded hover:bg-green-400 transition-colors"
                >
                  Create Your First Event
                </a>
              </div>
            ) : (
              userEvents.map((event) => (
                <div key={event.id} className="bg-black border-2 border-neon-green p-4 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-white mb-2">{event.title}</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-400">Date:</span>
                          <span className="text-white ml-2">
                            {new Date(event.event_date).toLocaleDateString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">Time:</span>
                          <span className="text-white ml-2">
                            {new Date(event.event_date).toLocaleTimeString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">Venue:</span>
                          <span className="text-white ml-2">{event.venue}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">City:</span>
                          <span className="text-white ml-2">{event.city}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Price:</span>
                          <span className="text-white ml-2">
                            {event.is_free ? (
                              <span className="text-neon-green font-bold">FREE</span>
                            ) : (
                              <span className="text-neon-green font-bold">${event.ticket_price}</span>
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">Created:</span>
                          <span className="text-white ml-2">
                            {new Date(event.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="ml-4">
                      <a
                        href={`/events/${event.id}`}
                        className="px-3 py-1 bg-neon-pink text-black font-bold rounded text-sm hover:bg-pink-400 transition-colors"
                      >
                        View Event
                      </a>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'rsvps' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-neon-pink">Events I'm Attending</h3>
            {userRsvps.length === 0 ? (
              <div className="bg-black border-2 border-gray-700 p-8 rounded-lg text-center">
                <p className="text-gray-400">You haven't RSVP'd to any events yet</p>
              </div>
            ) : (
              userRsvps.map((rsvp) => (
                <div key={rsvp.id} className="bg-black border-2 border-neon-green p-4 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-white mb-2">{rsvp.event.title}</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-400">Date:</span>
                          <span className="text-white ml-2">
                            {new Date(rsvp.event.event_date).toLocaleDateString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">Time:</span>
                          <span className="text-white ml-2">
                            {new Date(rsvp.event.event_date).toLocaleTimeString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">Venue:</span>
                          <span className="text-white ml-2">{rsvp.event.venue}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">City:</span>
                          <span className="text-white ml-2">{rsvp.event.city}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Status:</span>
                          <span className={`ml-2 font-bold ${
                            rsvp.status === 'going' ? 'text-neon-green' :
                            rsvp.status === 'maybe' ? 'text-neon-yellow' :
                            'text-neon-pink'
                          }`}>
                            {rsvp.status.toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">RSVP Date:</span>
                          <span className="text-white ml-2">
                            {new Date(rsvp.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="ml-4">
                      <a
                        href={`/events/${rsvp.event.id}`}
                        className="px-3 py-1 bg-neon-pink text-black font-bold rounded text-sm hover:bg-pink-400 transition-colors"
                      >
                        View Event
                      </a>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {error && (
          <div className="bg-red-900 border border-red-500 text-red-200 px-4 py-3 rounded">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
