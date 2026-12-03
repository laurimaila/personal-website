import { createDirectus, rest, readItems } from '@directus/sdk';

export interface BlogPostSummary {
  readonly id: number;
  slug: string;
  title: string;
  banner?: string;
  date_created: string;
  date_updated?: string;
  author: string;
}

export interface BlogPost extends BlogPostSummary {
  content: string;
}

interface Schema {
  blog_posts: BlogPost[];
}

const directus = createDirectus<Schema>(process.env.NEXT_PUBLIC_DIRECTUS_URL as string).with(
  rest(),
);

export const getPostPreviews = async (): Promise<BlogPostSummary[]> => {
  const res = await directus.request(
    readItems('blog_posts', {
      sort: ['-date_created'],
      fields: ['id', 'slug', 'title', 'banner', 'date_created', 'date_updated', 'author'],
    }),
  );
  return res as BlogPostSummary[];
};

export const getPostBySlug = async (slug: string): Promise<BlogPost> => {
  const res = await directus.request(
    readItems('blog_posts', {
      filter: {
        slug: {
          _eq: slug,
        },
      },
    }),
  );
  return res[0];
};

export default directus;
