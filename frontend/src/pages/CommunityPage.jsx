import { useMemo, useState } from 'react';
import { Heart, MessageCircle, Send, Sparkles, Tag } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { useApp } from '../context/AppContext';

const DESTINATION_TAGS = [
  'Coorg (Kodagu)',
  'Gokarna Cliff Beaches',
  'Badami Cave Temples',
  'Kabini Nagarhole Reserve',
  'Jog Falls & Sharavathi',
  'Udupi & Malpe Coast',
  'Nandi Hills Sunrise Ridge',
  'Udaipur City of Lakes',
  'Alleppey Backwaters',
  'Hampi Heritage Ruins',
  'Rishikesh River Valley',
  'Darjeeling Himalayan Ridge',
  'Munnar Tea Hills',
  'South Goa Coastline',
  'Jaipur Royal City',
];

export default function CommunityPage() {
  const { communityPosts, addCommunityPost, toggleLikePost, addCommentToPost } = useApp();

  const [title, setTitle] = useState('');
  const [destinationTag, setDestinationTag] = useState('Coorg (Kodagu)');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [filterTag, setFilterTag] = useState('All');
  const [commentDrafts, setCommentDrafts] = useState({});

  const handlePublish = (e) => {
    e.preventDefault();
    if (title.trim().length < 4) {
      setFormError('Please add a post headline (at least 4 characters).');
      return;
    }
    if (description.trim().length < 15) {
      setFormError('Please share at least 15 characters about your trip.');
      return;
    }
    setFormError('');
    addCommunityPost({ title, destinationTag, description, image });
    setTitle('');
    setDescription('');
    setImage('');
  };

  const handleCommentSubmit = (e, postId) => {
    e.preventDefault();
    const text = commentDrafts[postId] || '';
    if (!text.trim()) return;
    addCommentToPost(postId, text);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const visiblePosts = useMemo(() => {
    if (filterTag === 'All') return communityPosts;
    return communityPosts.filter((p) => p.destinationTag === filterTag);
  }, [communityPosts, filterTag]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-block rounded-full bg-coastal-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
          Traveller Community
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-forest-900 dark:text-white sm:text-4xl">
          Stories &amp; Photos from Fellow Travellers
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Share your trip highlights, tag destinations, like stories, and leave comments
          (persisted in LocalStorage).
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Create Post Form */}
        <form
          onSubmit={handlePublish}
          className="h-fit rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-forest-700 dark:text-sky-400" />
            <h2 className="text-lg font-bold text-forest-900 dark:text-white">Share a Travel Post</h2>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Post Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sunset kayaking at Palolem Bay"
                className="input-surface mt-1 w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Destination Tag
              </label>
              <select
                value={destinationTag}
                onChange={(e) => setDestinationTag(e.target.value)}
                className="input-surface mt-1 w-full px-3.5 py-2.5 text-sm"
              >
                {DESTINATION_TAGS.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Photo URL (optional)
              </label>
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="input-surface mt-1 w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Your Experience *
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell travellers what stood out, best timings, or food stops..."
                className="input-surface mt-1 w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            {formError && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{formError}</p>}

            <button type="submit" className="btn-primary w-full">
              Publish Story
            </button>
          </div>
        </form>

        {/* Feed */}
        <div className="space-y-6 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-sand-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Tag className="h-3.5 w-3.5" /> Filter tag:
            </span>
            {['All', ...DESTINATION_TAGS].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setFilterTag(tag)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  filterTag === tag
                    ? 'bg-forest-700 text-white dark:bg-coastal-600'
                    : 'bg-sand-100 text-slate-700 hover:bg-sand-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {visiblePosts.map((post) => (
            <article
              key={post.id}
              className="overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900"
            >
              {post.image && (
                <div className="h-60 overflow-hidden bg-sand-200 dark:bg-slate-800">
                  <SafeImage
                    src={post.image}
                    alt={post.title}
                    fallbackTitle={post.destinationTag}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-800 dark:bg-slate-800 dark:text-sky-300">
                    {post.destinationTag}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    By <strong className="text-slate-700 dark:text-slate-200">{post.author}</strong> ·{' '}
                    {post.createdAt}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-xl font-bold text-forest-900 dark:text-white">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {post.description}
                </p>

                <div className="mt-4 flex items-center gap-4 border-t border-sand-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => toggleLikePost(post.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                      post.likedByMe
                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300'
                        : 'bg-sand-100 text-slate-700 hover:bg-sand-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-rose-500' : ''}`} />
                    {post.likes} Likes
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <MessageCircle className="h-4 w-4" />
                    {post.comments.length} Comments
                  </span>
                </div>

                {post.comments.length > 0 && (
                  <div className="mt-4 space-y-2 rounded-xl bg-sand-50 p-3.5 dark:bg-slate-800">
                    {post.comments.map((c) => (
                      <div key={c.id} className="text-xs">
                        <strong className="text-forest-900 dark:text-white">{c.author}</strong>{' '}
                        <span className="text-slate-400">· {c.date}</span>
                        <p className="mt-0.5 text-slate-700 dark:text-slate-300">{c.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => handleCommentSubmit(e, post.id)}
                  className="mt-3 flex gap-2"
                >
                  <input
                    type="text"
                    value={commentDrafts[post.id] || ''}
                    onChange={(e) =>
                      setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    placeholder="Write a helpful comment..."
                    className="input-surface flex-1 px-3 py-2 text-xs"
                  />
                  <button type="submit" className="btn-secondary px-3 py-2 text-xs">
                    <Send className="h-3.5 w-3.5" />
                    Reply
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
