import { Hono } from 'hono';
import { reddit } from '@devvit/web/server';

export const api = new Hono();

api.get('/hot/:subreddit', async (c) => {
  const subredditName = c.req.param('subreddit');

  if (!subredditName) {
    return c.json(
      {
        message: 'Subreddit name is required.',
      },
      400
    );
  }

  try {
    const posts = await reddit
      .getHotPosts({
        subredditName,
        limit: 50,
        pageSize: 50,
      })
      .all();

    const result = posts.map((post) => ({
      id: post.id,
      title: post.title,
      author: post.authorName ?? 'unknown',
      score: post.score ?? 0,
      url: post.url ?? '',
      subreddit: subredditName,
    }));

    return c.json({
      posts: result,
    });
  } catch (error) {
    console.error('Reddit API error:', error);

    return c.json(
      {
        message:
          error instanceof Error
            ? error.message
            : 'Failed to fetch Reddit posts.',
      },
      500
    );
  }
});