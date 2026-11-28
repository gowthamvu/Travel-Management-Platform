import { useState } from 'react';
import { History, MessageSquarePlus, Star } from 'lucide-react';
import { tourmateApi } from '../services/api';
import { useApp } from '../context/AppContext';

export default function ReviewSection({
  targetType,
  targetId,
  targetName,
  reviews = [],
  onReviewSubmitted,
}) {
  const { user, feedbackHistory, addFeedbackRecord, showToast } = useApp();
  const [reviewerName, setReviewerName] = useState(user?.name || '');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    if (reviewerName.trim().length < 2) {
      return 'Please enter your name (at least 2 characters).';
    }
    if (rating < 1 || rating > 5) {
      return 'Please choose a rating between 1 and 5 stars.';
    }
    if (comment.trim().length < 10) {
      return 'Please share at least 10 characters in your review.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validate();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError('');
    setSubmitting(true);

    const payload = {
      targetType,
      targetId,
      targetName,
      reviewerName: reviewerName.trim(),
      rating,
      title: title.trim() || `${rating}-Star Visit`,
      comment: comment.trim(),
      date: new Date().toISOString().slice(0, 10),
    };

    try {
      const saved = await tourmateApi.createReview(payload);
      addFeedbackRecord(saved);
      showToast('Thank you! Review published and saved to your LocalStorage history.');
      setTitle('');
      setComment('');
      if (onReviewSubmitted) onReviewSubmitted(saved);
    } catch (err) {
      const localRecord = { ...payload, id: `local-rev-${Date.now()}`, offlineSaved: true };
      addFeedbackRecord(localRecord);
      setError(
        err.response?.data?.error ||
          'Backend API unavailable — review saved to your LocalStorage feedback history.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const localMatches = feedbackHistory.filter(
    (item) => item.targetType === targetType && item.targetId === targetId
  );

  const mergedReviews = [
    ...reviews,
    ...localMatches.filter((loc) => !reviews.some((apiRev) => apiRev.id === loc.id)),
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 lg:col-span-2"
      >
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="h-5 w-5 text-forest-700 dark:text-sky-400" />
          <h3 className="text-lg font-bold text-forest-900 dark:text-white">Write a Review</h3>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Rate {targetName} from 1 to 5 stars. Saved via API and LocalStorage history.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Your Rating</label>
            <div className="mt-1.5 flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="rounded-lg p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-semibold text-forest-800 dark:text-sky-300">{rating} / 5</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Your Name *</label>
            <input
              type="text"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="e.g., Priya Nair"
              className="input-surface mt-1 w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Headline</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summarize your experience"
              className="input-surface mt-1 w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Your Feedback *</label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share tips about timing, atmosphere, service, or food..."
              className="input-surface mt-1 w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </div>
      </form>

      <div className="space-y-4 lg:col-span-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-forest-900 dark:text-white">
            Traveller Reviews ({mergedReviews.length})
          </h3>
          {feedbackHistory.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-3 py-1 text-xs font-medium text-forest-800 dark:bg-slate-800 dark:text-sky-300">
              <History className="h-3.5 w-3.5" />
              {feedbackHistory.length} in your LocalStorage history
            </span>
          )}
        </div>

        {mergedReviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sand-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            No reviews yet for {targetName}. Be the first to share feedback!
          </div>
        ) : (
          mergedReviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-forest-900 dark:text-white">{rev.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    By <strong className="text-slate-700 dark:text-slate-200">{rev.reviewerName}</strong> · {rev.date}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2.5 py-1 text-xs font-bold text-forest-800 dark:bg-slate-800 dark:text-sky-300">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {Number(rev.rating).toFixed(1)}
                </div>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{rev.comment}</p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
