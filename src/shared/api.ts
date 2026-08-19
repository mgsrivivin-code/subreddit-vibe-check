export type RedditPost = {
  id: string;
  title: string;
  author: string;
  score: number;
  url: string;
  subreddit: string;
};

export type HotPostsResponse = {
  type: 'hotPosts';
  subreddit: string;
  posts: RedditPost[];
};

export type ErrorResponse = {
  status: 'error';
  message: string;
};