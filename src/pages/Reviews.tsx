import React, { useState } from 'react';
import { Star, ExternalLink, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useGoogleReviews, useGoogleReviewsSettings } from '@/hooks/useGoogleReviews';
import { Helmet } from 'react-helmet';

const Reviews = () => {
  const { data: settings } = useGoogleReviewsSettings();
  const [minRating, setMinRating] = useState<number>(0);
  const { data: reviews, isLoading } = useGoogleReviews(minRating || undefined);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const averageRating = reviews && reviews.length > 0
    ? (reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length).toFixed(1)
    : '0';

  const ratingCounts = reviews?.reduce((acc, review) => {
    acc[review.rating] = (acc[review.rating] || 0) + 1;
    return acc;
  }, {} as Record<number, number>) || {};

  return (
    <>
      <Helmet>
        <title>Customer Reviews - Luxury Watch Store</title>
        <meta name="description" content="Read authentic reviews from our verified customers. See what people are saying about their luxury watch purchases and shopping experience." />
      </Helmet>

      <div className="min-h-screen bg-background-light">
        {/* Hero Section */}
        <section className="bg-gradient-primary text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl md:text-6xl font-display font-bold mb-6">
              Customer Reviews
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              Authentic feedback from our valued customers
            </p>
          </div>
        </section>

        <div className="container mx-auto px-4 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Sidebar - Rating Summary */}
            <div className="lg:col-span-1">
              <Card className="bg-card border-border shadow-luxury p-8 sticky top-24">
                <h2 className="text-2xl font-bold text-foreground mb-6">
                  Overall Rating
                </h2>
                
                <div className="flex items-center gap-4 mb-8">
                  <div className="text-5xl font-bold text-primary">
                    {averageRating}
                  </div>
                  <div>
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < Math.round(Number(averageRating))
                              ? 'fill-primary text-primary'
                              : 'fill-muted text-muted'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Based on {reviews?.length || 0} reviews
                    </p>
                  </div>
                </div>

                {/* Rating Breakdown */}
                <div className="space-y-3 mb-8">
                  {[5, 4, 3, 2, 1].map((rating) => {
                    const count = ratingCounts[rating] || 0;
                    const percentage = reviews?.length ? (count / reviews.length) * 100 : 0;
                    
                    return (
                      <div key={rating} className="flex items-center gap-3">
                        <span className="text-sm font-medium text-foreground w-8">
                          {rating} <Star className="w-3 h-3 inline fill-primary text-primary" />
                        </span>
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground w-12 text-right">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Filter */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    Filter by Rating
                  </label>
                  <Select
                    value={minRating.toString()}
                    onValueChange={(value) => setMinRating(Number(value))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Ratings" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">All Ratings</SelectItem>
                      <SelectItem value="5">5 Stars Only</SelectItem>
                      <SelectItem value="4">4+ Stars</SelectItem>
                      <SelectItem value="3">3+ Stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {settings?.google_reviews_url && (
                  <Button
                    variant="outline"
                    className="w-full mt-6"
                    asChild
                  >
                    <a
                      href={settings.google_reviews_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2"
                    >
                      View on Google
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </Button>
                )}
              </Card>
            </div>

            {/* Right Content - Reviews List */}
            <div className="lg:col-span-2">
              {isLoading ? (
                <div className="space-y-6">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i} className="p-6 animate-pulse">
                      <div className="h-6 bg-muted rounded w-1/4 mb-4" />
                      <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                      <div className="h-4 bg-muted rounded w-2/3" />
                    </Card>
                  ))}
                </div>
              ) : reviews && reviews.length > 0 ? (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <Card key={review.id} className="bg-card border-border shadow-sm hover:shadow-luxury transition-shadow p-6">
                      <div className="flex items-start gap-4">
                        {review.author_photo_url ? (
                          <img
                            src={review.author_photo_url}
                            alt={review.author_name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-semibold text-primary">
                              {review.author_name.charAt(0)}
                            </span>
                          </div>
                        )}

                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-semibold text-foreground">
                                {review.author_name}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {review.relative_time_description} • {formatDate(review.time)}
                              </p>
                            </div>
                            {review.is_pinned && (
                              <Badge variant="secondary" className="ml-2">
                                Featured
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-1 mb-4">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating
                                    ? 'fill-primary text-primary'
                                    : 'fill-muted text-muted'
                                }`}
                              />
                            ))}
                          </div>

                          {review.text && (
                            <p className="text-foreground leading-relaxed">
                              {review.text}
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <p className="text-muted-foreground text-lg">
                    No reviews found matching your criteria
                  </p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Reviews;