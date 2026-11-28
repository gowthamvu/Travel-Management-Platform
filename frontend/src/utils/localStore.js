/**
 * Safe browser LocalStorage persistence helpers for TourMate.
 * Stores user-generated data (theme, wishlist, feedback history, itineraries,
 * community feed, and demo authentication session) without any database.
 */

export const STORAGE_KEYS = {
  THEME: 'tourmate_theme',
  AUTH_USER: 'tourmate_demo_user',
  AUTH_USERS_DB: 'tourmate_demo_accounts',
  WISHLIST: 'tourmate_wishlist',
  FEEDBACK_HISTORY: 'tourmate_feedback_history',
  SAVED_ITINERARIES: 'tourmate_saved_itineraries',
  COMMUNITY_POSTS: 'tourmate_community_posts',
  BOOKING_ENQUIRIES: 'tourmate_demo_enquiries',
};

export function readStorage(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallbackValue;
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully in demo mode
  }
}

export const INITIAL_COMMUNITY_POSTS = [
  {
    id: 'post-seed-1',
    author: 'Ananya Rao',
    destinationTag: 'Coorg (Kodagu)',
    title: 'Early Morning Mist Over Raja’s Seat & Abbey Falls',
    description:
      'Reached Raja’s Seat by 6:15 AM before the crowds arrived. Followed it up with fresh estate coffee and crisp Akki Roti in Madikeri town.',
    image:
      'https://images.unsplash.com/photo-1596895111956-bf1cf0599ce5?auto=format&fit=crop&w=900&q=80',
    createdAt: '2026-11-12',
    likes: 18,
    likedByMe: false,
    comments: [
      {
        id: 'c-1',
        author: 'Karthik M.',
        text: '6 AM is definitely the best slot for Coorg viewpoints!',
        date: '2026-11-13',
      },
    ],
  },
  {
    id: 'post-seed-2',
    author: 'Vikram Deshmukh',
    destinationTag: 'Hampi Heritage Ruins',
    title: 'Golden Hour Cycling Through Vijayanagara Bazaars',
    description:
      'Rented bicycles near Virupaksha Temple and rode out to Vittala Stone Chariot. The granite boulder hills turn bright copper at sunset.',
    image:
      'https://images.unsplash.com/photo-1600100397608-f010f423b971?auto=format&fit=crop&w=900&q=80',
    createdAt: '2026-11-15',
    likes: 24,
    likedByMe: false,
    comments: [],
  },
  {
    id: 'post-seed-3',
    author: 'Kavya Singhania',
    destinationTag: 'Udaipur City of Lakes',
    title: 'Sunset Reflections Across Lake Pichola',
    description:
      'Took the afternoon boat ride around Jag Mandir and stayed for dinner at Ambrai Ghat as City Palace lit up in gold.',
    image:
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=900&q=80',
    createdAt: '2026-11-18',
    likes: 31,
    likedByMe: false,
    comments: [],
  },
];
