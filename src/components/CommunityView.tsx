import React, { useState } from 'react';
import { Heart, Image as ImageIcon, MessageSquare, Send, UserCheck, UserPlus } from 'lucide-react';
import { CommunityPost, DogProfile, IndianCity } from '../types/pawfect';
import { IMG_COMMUNITY_PLAYDATE, IMG_INDIE_LEO } from '../data/seedData';

interface CommunityViewProps {
  currentUserId: string;
  currentUserName: string;
  currentUserCity: IndianCity;
  activeDog: DogProfile | undefined;
  posts: CommunityPost[];
  followedOwnerIds: string[];
  onCreatePost: (payload: {
    caption: string;
    topic: CommunityPost['topic'];
    imageUrl?: string;
  }) => void;
  onToggleLikePost: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onToggleFollow: (ownerId: string) => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  currentUserId,
  currentUserCity,
  activeDog,
  posts,
  followedOwnerIds,
  onCreatePost,
  onToggleLikePost,
  onAddComment,
  onToggleFollow,
}) => {
  const [cityFilter, setCityFilter] = useState<IndianCity | 'All'>('All');
  const [caption, setCaption] = useState('');
  const [topic, setTopic] = useState<CommunityPost['topic']>('Playdate Moment');
  const [selectedPhoto, setSelectedPhoto] = useState<string | undefined>(undefined);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [postError, setPostError] = useState<string | null>(null);

  const visiblePosts =
    cityFilter === 'All' ? posts : posts.filter((p) => p.city === cityFilter);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() || caption.trim().length < 6) {
      setPostError('Share at least a short sentence about your dog or care tip.');
      return;
    }
    setPostError(null);
    onCreatePost({
      caption: caption.trim(),
      topic,
      imageUrl: selectedPhoto,
    });
    setCaption('');
    setSelectedPhoto(undefined);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header & City Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Indian Pet Parent Community</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Share park moments, monsoon care tips, and dog socialisation stories
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="comm-city-filter" className="text-xs font-medium text-slate-600">
            City:
          </label>
          <select
            id="comm-city-filter"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value as IndianCity | 'All')}
            className="px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="All">All Cities</option>
            {Object.values(IndianCity).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Create Post Box */}
      <form
        onSubmit={handlePublish}
        className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-slate-900">
            Post as {activeDog?.name ?? 'Your Dog'}&apos;s Parent ({currentUserCity})
          </p>
          <select
            aria-label="Post topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value as CommunityPost['topic'])}
            className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg"
          >
            <option value="Playdate Moment">Playdate Moment</option>
            <option value="Care Tip">Care Tip</option>
            <option value="Park Meetup">Park Meetup</option>
            <option value="Adoption Story">Adoption Story</option>
          </select>
        </div>

        <label htmlFor="community-caption" className="sr-only">
          Write a community post
        </label>
        <textarea
          id="community-caption"
          rows={2}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Share a morning park story, Indie adoption update, or local care tip..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
        />

        {selectedPhoto && (
          <div className="relative w-full max-h-56 overflow-hidden rounded-xl border border-slate-200">
            <img
              src={selectedPhoto}
              alt="Uploaded dog moment preview"
              referrerPolicy="no-referrer"
              className="w-full h-48 object-cover"
            />
            <button
              type="button"
              onClick={() => setSelectedPhoto(undefined)}
              className="absolute top-2 right-2 px-2.5 py-1 text-xs font-semibold bg-slate-900/75 text-white rounded-lg"
            >
              Remove Photo
            </button>
          </div>
        )}

        {postError && <p className="text-xs text-rose-700">{postError}</p>}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <label className="min-h-[40px] px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-teal-700" />
              <span>Upload Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={() =>
                setSelectedPhoto((prev) =>
                  prev ? undefined : IMG_INDIE_LEO
                )
              }
              className="text-xs text-slate-500 hover:text-teal-800 underline-offset-2 hover:underline"
            >
              Use sample park photo
            </button>
          </div>

          <button
            type="submit"
            className="min-h-[40px] px-5 py-2 text-xs font-semibold text-white bg-teal-700 rounded-xl hover:bg-teal-800 transition-colors"
          >
            Publish Moment
          </button>
        </div>
      </form>

      {/* Posts Feed */}
      <div className="space-y-5">
        {visiblePosts.map((post) => {
          const isOwn = post.authorOwnerId === currentUserId;
          const isFollowing = followedOwnerIds.includes(post.authorOwnerId);
          const commentVal = commentDrafts[post.id] ?? '';

          return (
            <article
              key={post.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
            >
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      {post.authorName} · {post.dogName}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {post.city} · {post.topic} ·{' '}
                      {new Date(post.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </p>
                  </div>

                  {!isOwn && (
                    <button
                      type="button"
                      onClick={() => onToggleFollow(post.authorOwnerId)}
                      className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1.5 ${
                        isFollowing
                          ? 'bg-teal-50 border-teal-200 text-teal-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Following</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Follow</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-800 leading-relaxed">{post.caption}</p>
              </div>

              {post.imageUrl && (
                <div className="w-full max-h-[380px] overflow-hidden bg-slate-100 border-y border-slate-100">
                  <img
                    src={post.imageUrl || IMG_COMMUNITY_PLAYDATE}
                    alt={`${post.dogName} in ${post.city}`}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[380px] object-cover"
                  />
                </div>
              )}

              <div className="p-5 space-y-3">
                <div className="flex items-center gap-5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => onToggleLikePost(post.id)}
                    className={`min-h-[36px] flex items-center gap-1.5 transition-colors ${
                      post.likedByUser ? 'text-rose-600' : 'text-slate-600 hover:text-rose-600'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${post.likedByUser ? 'fill-current' : ''}`} />
                    <span className="tabular-nums">{post.likesCount} Likes</span>
                  </button>
                  <span className="flex items-center gap-1.5 text-slate-600 tabular-nums">
                    <MessageSquare className="w-4 h-4" />
                    <span>{post.comments.length} Comments</span>
                  </span>
                </div>

                {post.comments.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    {post.comments.map((c) => (
                      <div key={c.id} className="text-xs text-slate-700">
                        <span className="font-semibold text-slate-900">{c.authorName}</span>{' '}
                        <span className="text-slate-400">({c.authorCity}):</span>{' '}
                        <span>{c.text}</span>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!commentVal.trim()) return;
                    onAddComment(post.id, commentVal.trim());
                    setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
                  }}
                  className="flex items-center gap-2 pt-1"
                >
                  <input
                    type="text"
                    aria-label={`Comment on ${post.dogName}'s post`}
                    value={commentVal}
                    onChange={(e) =>
                      setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    placeholder="Write a kind comment..."
                    className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <button
                    type="submit"
                    aria-label="Post comment"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
