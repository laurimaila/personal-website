import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BlogPostSummary } from '@/lib/directus';

export const BlogPostNavigation = ({
  prevPost,
  nextPost,
}: {
  prevPost: BlogPostSummary | null;
  nextPost: BlogPostSummary | null;
}) => {
  // Don't render if no previous or next post
  if (!prevPost && !nextPost) {
    return null;
  }

  return (
    <nav className="mt-12 border-t border-border pt-8">
      <div className="flex items-center justify-center gap-5">
        {/* Previous/Newer  */}
        <div className="max-w-sm flex-1">
          {prevPost ? (
            <Link
              href={`/blog/${prevPost.slug}`}
              rel="prev"
              className="group flex items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:border-muted-foreground">
              <ChevronLeft className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-foreground" />
              <div className="text-left">
                <p className="mb-1 text-sm text-muted-foreground">Newer Post</p>
                <h3 className="line-clamp-2 font-medium text-foreground transition-colors group-hover:text-primary">
                  {prevPost.title}
                </h3>
              </div>
            </Link>
          ) : (
            <div className="p-4"></div>
          )}
        </div>

        {/* Next/Older */}
        <div className="max-w-sm flex-1">
          {nextPost ? (
            <Link
              href={`/blog/${nextPost.slug}`}
              rel="next"
              className="group flex items-center justify-end gap-3 rounded-lg border border-border p-4 text-right transition-colors hover:border-muted-foreground">
              <div className="text-right">
                <p className="mb-1 text-sm text-muted-foreground">Older Post</p>
                <h3 className="line-clamp-2 font-medium text-foreground transition-colors group-hover:text-primary">
                  {nextPost.title}
                </h3>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-foreground" />
            </Link>
          ) : (
            <div className="p-4"></div>
          )}
        </div>
      </div>
    </nav>
  );
};
