import { cn } from '@/lib/utils';
import { formatDate } from 'date-fns';
import Image from 'next/image';
import Link from 'next/link';
import type { FC } from 'react';
import type { BlogPostSummary } from '@/lib/directus';

export const BlogPostPreview = ({ post }: { post: BlogPostSummary }) => {
  return (
    <div className="wrap-break-word">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-video">
        {post.banner ? (
          <Image
            unoptimized
            preload
            fill
            alt={post.title}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            src={`${process.env.NEXT_PUBLIC_DIRECTUS_URL}/assets/${post.banner}?format=avif`}
          />
        ) : (
          <div className="relative h-full w-full overflow-hidden bg-linear-to-br from-blue-900 via-slate-800 to-indigo-900">
            <div className="absolute right-6 bottom-6 h-16 w-16 rounded-full bg-white/10 blur-xl"></div>
          </div>
        )}
      </Link>
      <div className="mt-4 grid grid-cols-1 gap-3 md:col-span-2">
        <Link href={`/blog/${post.slug}`}>
          <h2 className="font-sans text-xl font-semibold tracking-tighter text-foreground md:text-2xl">
            {post.title}
          </h2>
        </Link>
        <div className="prose tracking-tighter text-muted-foreground lg:prose-lg">
          {formatDate(post.date_created, 'd MMMM yyyy')}
        </div>
        <div className="prose line-clamp-4 leading-relaxed text-muted-foreground md:text-lg lg:prose-lg">
          {post.author}
        </div>
      </div>
    </div>
  );
};

export const BlogPostsPreview: FC<{ posts: BlogPostSummary[]; className?: string }> = ({
  posts,
  className,
}) => {
  return (
    <div
      className={cn('my-8 grid grid-cols-1 gap-16 md:my-16 md:grid-cols-2 lg:gap-28', className)}>
      {posts.map((post) => (
        <BlogPostPreview key={post.id} post={post} />
      ))}
    </div>
  );
};
