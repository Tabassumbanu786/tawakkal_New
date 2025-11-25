import React from 'react';
import { Star, ExternalLink, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGoogleReviews, useGoogleReviewsSettings } from '@/hooks/useGoogleReviews';
import { ScrollReveal } from '@/components/ScrollReveal';
import { Link } from 'react-router-dom';

const GoogleReviews = () => {
  const { data: settings, isError: settingsError } = useGoogleReviewsSettings();
  const { data: reviews, isLoading, isError: reviewsError } = useGoogleReviews(settings?.min_rating || 4);
  const [currentIndex, setCurrentIndex] = React.useState(0);

  const displayReviews = reviews?.slice(0, settings?.reviews_to_show || 5) || [];

  const nextReview = () => {
    setCurrentIndex((prev) => (prev + 1) % displayReviews.length);
  };

  const prevReview = () => {
    setCurrentIndex((prev) => (prev - 1 + displayReviews.length) % displayReviews.length);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const truncateText = (text: string, maxLength: number = 200) => {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Don't show anything if loading, error, or no reviews
  if (isLoading || settingsError || reviewsError || !displayReviews.length) {
    return null;
  }

  return (
    <ScrollReveal>
      <section className="py-20 bg-background-dark">
        <div className="container mx-auto px-4">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
              Customer <span className="text-primary">Reviews</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              See what our verified customers are saying about their experience with us
            </p>
          </div>

          {/* Review Carousel */}
          <div className="max-w-4xl mx-auto mb-12">
            <div className="relative">
              <Card className="bg-card border-border shadow-luxury p-8 md:p-12">
                <Quote className="w-12 h-12 text-primary/20 mb-6" />
                
                {displayReviews[currentIndex] && (
                  <div className="space-y-6">
                    {/* Rating */}
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-6 h-6 ${
                            i < displayReviews[currentIndex].rating
                              ? 'fill-primary text-primary'
                              : 'fill-muted text-muted'
                          }`}
                        />
                      ))}
                    </div>

                    {/* Review Text */}
                    <p className="text-lg text-foreground leading-relaxed">
                      {truncateText(displayReviews[currentIndex].text || '', 300)}
                    </p>

                    {/* Author Info */}
                    <div className="flex items-center gap-4 pt-6 border-t border-border">
                      {displayReviews[currentIndex].author_photo_url ? (
                        <img
                          src={displayReviews[currentIndex].author_photo_url}
                          alt={displayReviews[currentIndex].author_name}
                          className="w-14 h-14 rounded-full object-cover border-2 border-primary/20"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-xl font-semibold text-primary">
                            {displayReviews[currentIndex].author_name.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-foreground">
                          {displayReviews[currentIndex].author_name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {displayReviews[currentIndex].relative_time_description} • {formatDate(displayReviews[currentIndex].time)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </Card>

              {/* Navigation Buttons */}
              {displayReviews.length > 1 && (
                <>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={prevReview}
                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 md:-translate-x-full md:left-0 bg-card hover:bg-primary hover:text-primary-foreground transition-colors"
                    aria-label="Previous review"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={nextReview}
                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 md:translate-x-full md:right-0 bg-card hover:bg-primary hover:text-primary-foreground transition-colors"
                    aria-label="Next review"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </>
              )}
            </div>

            {/* Dots Indicator */}
            {displayReviews.length > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                {displayReviews.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === currentIndex
                        ? 'bg-primary w-8'
                        : 'bg-muted hover:bg-primary/50'
                    }`}
                    aria-label={`Go to review ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/reviews">
              <Button variant="default" size="lg" className="w-full sm:w-auto">
                View All Reviews
              </Button>
            </Link>
            {settings?.google_reviews_url && (
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
                asChild
              >
                <a
                  href={settings.google_reviews_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2"
                >
                  Read all reviews on Google
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
};

export default GoogleReviews;