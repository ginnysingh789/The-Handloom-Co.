import React from 'react';
import { cn } from '@/lib/utils';

export interface TestimonialReview {
  _id?: string;
  name: string;
  role?: string;
  username?: string;
  text?: string;
  body?: string;
  rating?: number;
  profile?: string;
}

function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  children,
  repeat = 4,
}: {
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  children: React.ReactNode;
  repeat?: number;
}) {
  return (
    <div
      className={cn(
        'group flex overflow-hidden p-2 [--duration:30s] [--gap:1rem] [gap:var(--gap)]',
        className,
      )}
    >
      {Array.from({ length: repeat }).map((_, i) => (
        <div
          key={i}
          aria-hidden={i > 0}
          className={cn(
            'flex shrink-0 justify-around [gap:var(--gap)] animate-marquee flex-row',
            pauseOnHover && 'group-hover:[animation-play-state:paused]',
            reverse && '[animation-direction:reverse]',
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: TestimonialReview }) {
  const quote = review.text ?? review.body ?? '';
  const subtitle = review.role || review.username;
  const rating = review.rating ?? 5;
  const initials = review.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <div className="relative h-full w-72 sm:w-80 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-gray-200/80 bg-white p-5 shadow-none transition-colors hover:border-primary/40">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-row items-center gap-2.5 min-w-0">
            {review.profile ? (
              <img
                className="h-9 w-9 rounded-full object-cover shrink-0"
                width={36}
                height={36}
                alt={review.name}
                src={review.profile}
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {initials || 'C'}
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{review.name}</p>
              {subtitle && (
                <p className="truncate text-xs font-medium text-slate-500">{subtitle}</p>
              )}
            </div>
          </div>
          <div className="flex shrink-0 text-accent-gold">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className="material-symbols-outlined text-sm"
                style={{ fontVariationSettings: star <= rating ? "'FILL' 1" : "'FILL' 0" }}
              >
                star
              </span>
            ))}
          </div>
        </div>
        <p className="text-sm leading-relaxed text-slate-600 line-clamp-3">"{quote}"</p>
      </div>
    </div>
  );
}

export default function TestimonialMarquee({
  reviews,
  fadeFromClass = 'from-background-light',
}: {
  reviews: TestimonialReview[];
  fadeFromClass?: string;
}) {
  if (!reviews?.length) return null;

  const mid = Math.ceil(reviews.length / 2);
  const firstRow = reviews.length > 1 ? reviews.slice(0, mid) : reviews;
  const secondRow = reviews.length > 1 ? reviews.slice(mid) : reviews;

  return (
    <div className="relative flex w-full flex-col items-center justify-center overflow-hidden">
      <Marquee pauseOnHover className="[--duration:30s]">
        {firstRow.map((review, i) => (
          <ReviewCard key={review._id || `row1-${i}`} review={review} />
        ))}
      </Marquee>
      <Marquee reverse pauseOnHover className="[--duration:30s]">
        {secondRow.map((review, i) => (
          <ReviewCard key={review._id || `row2-${i}`} review={review} />
        ))}
      </Marquee>
      <div
        className={cn(
          'pointer-events-none absolute inset-y-0 left-0 w-1/6 sm:w-1/4 bg-gradient-to-r to-transparent',
          fadeFromClass,
        )}
      />
      <div
        className={cn(
          'pointer-events-none absolute inset-y-0 right-0 w-1/6 sm:w-1/4 bg-gradient-to-l to-transparent',
          fadeFromClass,
        )}
      />
    </div>
  );
}
