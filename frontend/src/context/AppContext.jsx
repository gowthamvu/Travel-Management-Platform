import { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_COMMUNITY_POSTS,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from '../utils/localStore';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.THEME, 'light');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [user, setUser] = useState(() => readStorage(STORAGE_KEYS.AUTH_USER, null));
  const [accounts, setAccounts] = useState(() =>
    readStorage(STORAGE_KEYS.AUTH_USERS_DB, [
      {
        id: 'demo-traveller',
        name: 'Aarav Explorer',
        email: 'demo@tourmate.in',
        password: 'demo123',
        role: 'traveller',
        homeCity: 'Bengaluru',
      },
      {
        id: 'demo-admin',
        name: 'TourMate Curator',
        email: 'admin@tourmate.in',
        password: 'admin123',
        role: 'admin',
        homeCity: 'Bengaluru',
      },
    ])
  );
  const [wishlist, setWishlist] = useState(() => readStorage(STORAGE_KEYS.WISHLIST, []));
  const [feedbackHistory, setFeedbackHistory] = useState(() =>
    readStorage(STORAGE_KEYS.FEEDBACK_HISTORY, [])
  );
  const [savedItineraries, setSavedItineraries] = useState(() =>
    readStorage(STORAGE_KEYS.SAVED_ITINERARIES, [])
  );
  const [communityPosts, setCommunityPosts] = useState(() =>
    readStorage(STORAGE_KEYS.COMMUNITY_POSTS, INITIAL_COMMUNITY_POSTS)
  );
  const [enquiries, setEnquiries] = useState(() =>
    readStorage(STORAGE_KEYS.BOOKING_ENQUIRIES, [])
  );
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const isDark = theme === 'dark';
    writeStorage(STORAGE_KEYS.THEME, theme);
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }, [theme]);

  useEffect(() => writeStorage(STORAGE_KEYS.AUTH_USER, user), [user]);
  useEffect(() => writeStorage(STORAGE_KEYS.AUTH_USERS_DB, accounts), [accounts]);
  useEffect(() => writeStorage(STORAGE_KEYS.WISHLIST, wishlist), [wishlist]);
  useEffect(() => writeStorage(STORAGE_KEYS.FEEDBACK_HISTORY, feedbackHistory), [feedbackHistory]);
  useEffect(() => writeStorage(STORAGE_KEYS.SAVED_ITINERARIES, savedItineraries), [savedItineraries]);
  useEffect(() => writeStorage(STORAGE_KEYS.COMMUNITY_POSTS, communityPosts), [communityPosts]);
  useEffect(() => writeStorage(STORAGE_KEYS.BOOKING_ENQUIRIES, enquiries), [enquiries]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} Mode`, 'info');
      return next;
    });
  };

  const showToast = (message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr && Date.now() - curr.id >= 2900 ? null : curr));
    }, 3000);
  };

  // Demo authentication (explicitly client-side LocalStorage only)
  const loginDemo = (email, password) => {
    const match = accounts.find(
      (acc) =>
        acc.email.toLowerCase() === email.trim().toLowerCase() &&
        acc.password === password
    );
    if (!match) {
      return { ok: false, error: 'Invalid demo email or password.' };
    }
    const session = {
      id: match.id,
      name: match.name,
      email: match.email,
      role: match.role,
      homeCity: match.homeCity,
      loggedInAt: new Date().toISOString(),
    };
    setUser(session);
    showToast(`Signed in as ${session.name} (Demo Session)`);
    return { ok: true, user: session };
  };

  const registerDemo = ({ name, email, password, homeCity }) => {
    const exists = accounts.some(
      (acc) => acc.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'An account with this email already exists in demo storage.' };
    }
    const newAccount = {
      id: `demo-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: 'traveller',
      homeCity: (homeCity || 'Bengaluru').trim(),
    };
    setAccounts((prev) => [...prev, newAccount]);
    const session = {
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      role: newAccount.role,
      homeCity: newAccount.homeCity,
      loggedInAt: new Date().toISOString(),
    };
    setUser(session);
    showToast(`Welcome, ${session.name}! Demo account saved locally.`);
    return { ok: true, user: session };
  };

  const logoutDemo = () => {
    setUser(null);
    showToast('Signed out of demo session.', 'info');
  };

  // Wishlist management
  const isWishlisted = (itemType, itemId) =>
    wishlist.some((entry) => entry.itemType === itemType && entry.id === itemId);

  const toggleWishlist = (itemType, item) => {
    setWishlist((prev) => {
      const exists = prev.some((entry) => entry.itemType === itemType && entry.id === item.id);
      if (exists) {
        showToast(`Removed ${item.name} from wishlist.`, 'info');
        return prev.filter((entry) => !(entry.itemType === itemType && entry.id === item.id));
      }
      showToast(`Saved ${item.name} to wishlist!`);
      return [
        {
          id: item.id,
          itemType,
          name: item.name,
          subtitle: item.location || item.destinationName || `${item.city}, ${item.state}`,
          category: item.category || (itemType === 'hotel' ? 'Hotel' : 'Place'),
          rating: item.rating,
          pricePerNight: item.pricePerNight,
          image: item.image,
          savedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const removeWishlistItem = (itemType, itemId) => {
    setWishlist((prev) =>
      prev.filter((entry) => !(entry.itemType === itemType && entry.id === itemId))
    );
    showToast('Removed item from wishlist.', 'info');
  };

  // Feedback history in LocalStorage
  const addFeedbackRecord = (review) => {
    setFeedbackHistory((prev) => [review, ...prev]);
  };

  // Saved itineraries in LocalStorage
  const saveItineraryRecord = (plan) => {
    const entry = {
      ...plan,
      savedId: `itin-${Date.now()}`,
      savedAt: new Date().toISOString(),
    };
    setSavedItineraries((prev) => [entry, ...prev]);
    showToast('Itinerary saved to LocalStorage!');
    return entry;
  };

  const deleteItineraryRecord = (savedId) => {
    setSavedItineraries((prev) => prev.filter((item) => item.savedId !== savedId));
    showToast('Saved itinerary removed.', 'info');
  };

  // Booking enquiries (demo without real payments)
  const addBookingEnquiry = (enquiry) => {
    const entry = { ...enquiry, id: `enq-${Date.now()}`, createdAt: new Date().toISOString() };
    setEnquiries((prev) => [entry, ...prev]);
    showToast(`Demo enquiry submitted for ${enquiry.hotelName}!`);
    return entry;
  };

  // Community feed in LocalStorage
  const addCommunityPost = ({ title, destinationTag, description, image }) => {
    const post = {
      id: `post-${Date.now()}`,
      author: user?.name || 'Guest Traveller',
      destinationTag: destinationTag.trim(),
      title: title.trim(),
      description: description.trim(),
      image: image.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      likes: 0,
      likedByMe: false,
      comments: [],
    };
    setCommunityPosts((prev) => [post, ...prev]);
    showToast('Travel story posted to community feed!');
    return post;
  };

  const toggleLikePost = (postId) => {
    setCommunityPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const nextLiked = !post.likedByMe;
        return {
          ...post,
          likedByMe: nextLiked,
          likes: Math.max(0, post.likes + (nextLiked ? 1 : -1)),
        };
      })
    );
  };

  const addCommentToPost = (postId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCommunityPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: [
            ...post.comments,
            {
              id: `c-${Date.now()}`,
              author: user?.name || 'Guest Traveller',
              text: trimmed,
              date: new Date().toISOString().slice(0, 10),
            },
          ],
        };
      })
    );
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        user,
        loginDemo,
        registerDemo,
        logoutDemo,
        wishlist,
        isWishlisted,
        toggleWishlist,
        removeWishlistItem,
        feedbackHistory,
        addFeedbackRecord,
        savedItineraries,
        saveItineraryRecord,
        deleteItineraryRecord,
        enquiries,
        addBookingEnquiry,
        communityPosts,
        addCommunityPost,
        toggleLikePost,
        addCommentToPost,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
