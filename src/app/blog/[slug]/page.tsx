import { BlogPostContent } from '@/components/BlogPostContent';
import { BlogPostNavigation } from '@/components/BlogPostNavigation';
import { config } from '@/config';
import { notFound } from 'next/navigation';
import { getPostPreviews, getPostBySlug } from '@/lib/directus';
import type { BlogPostSummary } from '@/lib/directus';
import { getExcerpt } from '@/lib/excerpt';
import type { Metadata } from 'next';
import type { BlogPosting, WithContext } from 'schema-dts';

export const dynamicParams = true;
export const revalidate = 120; // Revalidate every 2 minutes

// Generate static pages for specified slugs
export async function generateStaticParams() {
  const posts = await getPostPreviews();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const res = await getPostBySlug(params.slug);
  if (!res) {
    return {
      title: 'Blog post not found :(',
    };
  }

  const { title, content, banner } = res;
  // Use site description if post is empty
  const description = getExcerpt(content) || config.blog.metadata.description;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      // JPEG for compatibility
      images: banner
        ? [
            {
              url: `${process.env.NEXT_PUBLIC_DIRECTUS_URL}/assets/${banner}?width=1200&height=630&fit=cover&format=jpg`,
              width: 1200,
              height: 630,
              alt: title,
            },
          ]
        : [],
    },
  };
}

function getAdjacentPosts(posts: BlogPostSummary[], currentSlug: string) {
  const currentIndex = posts.findIndex((post) => post.slug === currentSlug);

  if (currentIndex === -1) {
    return { prevPost: null, nextPost: null };
  }

  // Assuming posts are ordered by date (newest first)
  // Previous post = newer post (index - 1)
  // Next post = older post (index + 1)
  const prevPost = currentIndex > 0 ? posts[currentIndex - 1] : null;
  const nextPost = currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null;

  return { prevPost, nextPost };
}

const Page = async (props: { params: Promise<{ slug: string }> }) => {
  const params = await props.params;
  const post = await getPostBySlug(params.slug);

  if (!post) {
    return notFound();
  }

  const allPosts = await getPostPreviews();
  const { prevPost, nextPost } = getAdjacentPosts(allPosts, params.slug);

  const { title, date_created, date_updated, author } = post;

  const jsonLd: WithContext<BlogPosting> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    datePublished: date_created ? date_created.toString() : undefined,
    dateModified: date_updated ? date_updated.toString() : undefined,
    author: {
      '@type': 'Person',
      name: author ?? undefined,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container mx-auto px-5">
        <BlogPostContent post={post} />

        {/* Link to next/previous */}
        <BlogPostNavigation nextPost={nextPost} prevPost={prevPost} />
      </div>
    </>
  );
};

export default Page;
