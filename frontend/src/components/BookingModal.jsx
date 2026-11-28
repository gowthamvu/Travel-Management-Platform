import { useState } from 'react';
import { CalendarCheck, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function BookingModal({ hotel, onClose }) {
  const { user, addBookingEnquiry } = useApp();
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [checkIn, setCheckIn] = useState('2026-12-10');
  const [nights, setNights] = useState(2);
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!hotel) return null;

  const estimatedTotal = Number(hotel.pricePerNight || 0) * Math.max(1, Number(nights || 1));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (guestName.trim().length < 2) {
      setError('Please enter guest full name.');
      return;
    }
    if (!guestEmail.includes('@')) {
      setError('Please enter a valid contact email.');
      return;
    }
    setError('');
    addBookingEnquiry({
      hotelId: hotel.id,
      hotelName: hotel.name,
      location: hotel.location,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      checkIn,
      nights: Number(nights),
      guests: Number(guests),
      estimatedTotal,
      notes: notes.trim(),
    });
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-3xl border border-sand-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-coastal-100 px-2.5 py-0.5 text-[11px] font-semibold text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
              <Info className="h-3 w-3" /> Demo Booking Enquiry (No Payment Processed)
            </span>
            <h3 className="mt-2 font-display text-xl font-bold text-forest-900 dark:text-white">
              {hotel.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{hotel.location}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking enquiry modal"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-sand-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 rounded-2xl bg-forest-50 p-6 text-center dark:bg-slate-800">
            <CheckCircle2 className="mx-auto h-10 w-10 text-forest-700 dark:text-sky-400" />
            <h4 className="mt-3 text-lg font-bold text-forest-900 dark:text-white">Enquiry Recorded!</h4>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Your demo stay enquiry for <strong>{nights} night(s)</strong> (₹
              {estimatedTotal.toLocaleString('en-IN')}) has been saved to LocalStorage. No real
              charge or reservation was made.
            </p>
            <button type="button" onClick={onClose} className="btn-primary mt-5">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Guest Name *</label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="input-surface mt-1 w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Email *</label>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="input-surface mt-1 w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Check-in</label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="input-surface mt-1 w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Nights</label>
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={nights}
                  onChange={(e) => setNights(e.target.value)}
                  className="input-surface mt-1 w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Guests</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="input-surface mt-1 w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Special Requests</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Early check-in, mountain view, vegetarian breakfast..."
                className="input-surface mt-1 w-full px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-forest-50 px-4 py-3 text-sm dark:bg-slate-800">
              <span className="text-slate-600 dark:text-slate-300">Estimated Stay Total:</span>
              <strong className="text-lg text-forest-800 dark:text-sky-300">
                ₹{estimatedTotal.toLocaleString('en-IN')}
              </strong>
            </div>

            {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}

            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                <CalendarCheck className="h-4 w-4" />
                Send Demo Enquiry
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
