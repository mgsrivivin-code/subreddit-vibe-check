import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Sentiment from 'sentiment';

type RedditPost = {
  id: string;
  title: string;
  author: string;
  score: number;
  url: string;
  subreddit: string;
};

type AnalyzedPost = RedditPost & {
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  sentimentScore: number;
};

const sentiment = new Sentiment();

export const App = () => {
  const [subreddit, setSubreddit] = useState('technology');
  const [posts, setPosts] = useState<AnalyzedPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchPosts = async () => {
    const name = subreddit.trim().replace(/^r\//i, '');

    if (!name) {
      setError('Please enter a subreddit name.');
      return;
    }

    setLoading(true);
    setError('');
    setPosts([]);

    try {
      const response = await fetch(
        `/api/hot/${encodeURIComponent(name)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Failed to fetch Reddit posts.'
        );
      }

      const analyzed: AnalyzedPost[] = data.posts.map(
        (post: RedditPost) => {
          const result = sentiment.analyze(post.title);

          let sentimentLabel: AnalyzedPost['sentiment'];

          if (result.score > 0) {
            sentimentLabel = 'Positive';
          } else if (result.score < 0) {
            sentimentLabel = 'Negative';
          } else {
            sentimentLabel = 'Neutral';
          }

          return {
            ...post,
            sentiment: sentimentLabel,
            sentimentScore: result.score,
          };
        }
      );

      setPosts(analyzed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while fetching Reddit posts.'
      );
    } finally {
      setLoading(false);
    }
  };

  const positive = posts.filter(
    (post) => post.sentiment === 'Positive'
  ).length;

  const neutral = posts.filter(
    (post) => post.sentiment === 'Neutral'
  ).length;

  const negative = posts.filter(
    (post) => post.sentiment === 'Negative'
  ).length;

  const averageSentiment =
    posts.length === 0
      ? 0
      : posts.reduce(
          (sum, post) => sum + post.sentimentScore,
          0
        ) / posts.length;

  const vibe =
    posts.length === 0
      ? 'No vibe yet'
      : averageSentiment > 0.5
        ? '😊 Positive Vibe'
        : averageSentiment < -0.5
          ? '😞 Negative Vibe'
          : '😐 Neutral Vibe';

  const vibeDescription =
    posts.length === 0
      ? 'Enter a subreddit to analyze its vibe.'
      : averageSentiment > 0.5
        ? 'The recent posts are generally positive.'
        : averageSentiment < -0.5
          ? 'The recent posts are generally negative.'
          : 'The recent posts have a mostly neutral vibe.';

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8 text-gray-900">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold">
            🔥 The Subreddit Vibe Check
          </h1>

          <p className="mt-2 text-gray-600">
            Analyze the sentiment of the 50 hottest posts on any subreddit.
          </p>
        </header>

        {/* Search */}
        <div className="rounded-xl bg-white p-5 shadow">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={subreddit}
              onChange={(e) => setSubreddit(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  fetchPosts();
                }
              }}
              placeholder="Enter subreddit, e.g. technology"
              className="flex-1 rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
            />

            <button
              onClick={fetchPosts}
              disabled={loading}
              className="rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'Check Vibe'}
            </button>
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-red-100 p-3 text-red-700">
              {error}
            </p>
          )}
        </div>

        {/* Results */}
        {posts.length > 0 && (
          <>
            {/* Overall Vibe */}
            <div className="mt-6 rounded-xl bg-white p-6 text-center shadow">
              <p className="text-sm uppercase tracking-wide text-gray-500">
                r/{posts[0]?.subreddit}
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                {vibe}
              </h2>

              <p className="mt-2 text-gray-600">
                Based on {posts.length} hot post titles
              </p>

              <p className="mt-2 text-gray-500">
                Average sentiment score:{' '}
                <span className="font-semibold">
                  {averageSentiment.toFixed(2)}
                </span>
              </p>

              <p className="mt-2 text-gray-500">
                {vibeDescription}
              </p>
            </div>

            {/* Summary Cards */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

              {/* Positive */}
              <div className="rounded-xl bg-white p-5 text-center shadow">
                <div className="text-3xl">😊</div>

                <div className="mt-2 text-2xl font-bold text-green-600">
                  {positive}
                </div>

                <div className="text-gray-500">
                  Positive
                </div>
              </div>

              {/* Neutral */}
              <div className="rounded-xl bg-white p-5 text-center shadow">
                <div className="text-3xl">😐</div>

                <div className="mt-2 text-2xl font-bold">
                  {neutral}
                </div>

                <div className="text-gray-500">
                  Neutral
                </div>
              </div>

              {/* Negative */}
              <div className="rounded-xl bg-white p-5 text-center shadow">
                <div className="text-3xl">😞</div>

                <div className="mt-2 text-2xl font-bold text-red-600">
                  {negative}
                </div>

                <div className="text-gray-500">
                  Negative
                </div>
              </div>

            </div>

            {/* Posts */}
            <div className="mt-6 space-y-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-xl bg-white p-5 shadow"
                >
                  <div className="flex items-start justify-between gap-4">

                    <div className="min-w-0">
                      <h3 className="font-semibold leading-6">
                        {post.title}
                      </h3>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${
                        post.sentiment === 'Positive'
                          ? 'bg-green-100 text-green-700'
                          : post.sentiment === 'Negative'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {post.sentiment}
                    </span>

                  </div>

                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">

                    <span>
                      💬 Sentiment score: {post.sentimentScore}
                    </span>

                    <span>
                      ⭐ Reddit score: {post.score}
                    </span>

                    <span>
                      u/{post.author}
                    </span>

                  </div>

                  {post.url && (
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block text-sm font-medium text-orange-600 hover:text-orange-700"
                    >
                      View Reddit post →
                    </a>
                  )}
                </article>
              ))}
            </div>
          </>
        )}

      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);