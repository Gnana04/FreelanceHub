import React from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating = 5.0, totalReviews, showScore = true, size = 'sm' }) => {
  const stars = [1, 2, 3, 4, 5];
  const starSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const roundedRating = Math.round(rating * 10) / 10;

  return (
    <div className="flex items-center gap-1.5 text-amber-500">
      <div className="flex items-center">
        {stars.map((star) => (
          <Star
            key={star}
            className={`${starSizes[size] || starSizes.sm} ${
              star <= Math.round(rating)
                ? 'fill-amber-400 text-amber-400'
                : 'text-slate-300'
            }`}
          />
        ))}
      </div>
      {showScore && (
        <span className="font-semibold text-slate-800 text-sm">
          {roundedRating.toFixed(1)}
        </span>
      )}
      {totalReviews !== undefined && (
        <span className="text-slate-400 text-xs">({totalReviews})</span>
      )}
    </div>
  );
};

export default StarRating;
