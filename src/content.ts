export const author = {
  name: 'Hugo Dettner Källander',
  github: 'https://github.com/hugokallander',
  linkedin: 'https://www.linkedin.com/in/hugodk/',
  email: 'mailto:hugokallander@gmail.com',
};

export const bio = 'I previously built and evaluated AI systems at Tandem Health. Before that, I worked on research software at SciLifeLab and KTH, where I studied computer science and machine learning.';

type PostImage = {
  image: ImageMetadata;
  inlineSvg?: string;
  alt: string;
  fit?: 'contain';
};

type PostBlock = { body: string; heading?: string } | { image: PostImage };

export type PostMotif = 'runes' | 'eval' | 'ruler' | 'tools';

export const postMotifColors: Record<PostMotif, string> = {
  runes: '#9b2c24',
  eval: '#235a6b',
  ruler: '#4a4740',
  tools: '#385e47',
};

export type Post = {
  slug: string;
  title: string;
  draft?: boolean;
  sample?: boolean;
  motif?: PostMotif;
  date: string;
  dateLabel: string;
  content: PostBlock[];
};

const publishedPosts: Post[] = [];

export const posts = import.meta.env.MODE === 'development'
  ? [...publishedPosts, ...(await import('./preview-posts')).previewPosts]
  : publishedPosts.filter((post) => !post.draft && !post.sample);

export function firstPostImage(post: Post) {
  return post.content.find((block) => 'image' in block)?.image;
}

export function postExcerpt(post: Post) {
  const opening = post.content.find((block) => 'body' in block)?.body ?? '';
  const words = opening.match(/\S+/g) ?? [];
  const limit = 45;
  if (words.length <= limit) return opening.trim();
  return words.slice(0, limit).join(' ').replace(/[.,!?:;…–—]+$/, '') + '…';
}
