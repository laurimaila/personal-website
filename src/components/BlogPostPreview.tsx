import { cn } from '@/lib/utils';
import { formatDate } from 'date-fns';
import Image from 'next/image';
import Link from 'next/link';
import { FC } from 'react';
import type { BlogPostSummary } from '@/lib/directus';

export const BlogPostPreview = ({ post }: { post: BlogPostSummary }) => {
  return (
    <div className="wrap-break-word">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-video">
        {post.banner ? (
          <Image
            unoptimized
            priority={true}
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
          <h2 className="text-foreground font-sans text-xl font-semibold tracking-tighter md:text-2xl">
            {post.title}
          </h2>
        </Link>
        <div className="prose text-muted-foreground lg:prose-lg tracking-tighter">
          {formatDate(post.date_created, 'd MMMM yyyy')}
        </div>
        <div className="prose text-muted-foreground lg:prose-lg line-clamp-4 leading-relaxed md:text-lg">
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
