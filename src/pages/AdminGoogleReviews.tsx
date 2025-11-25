import React, { useState } from 'react';
import { RefreshCw, Save, Eye, EyeOff, Pin, PinOff, ExternalLink } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  useGoogleReviews,
  useGoogleReviewsSettings,
  useUpdateGoogleReviewsSettings,
  useFetchGoogleReviews,
  useToggleReviewVisibility,
  useToggleReviewPin,
} from '@/hooks/useGoogleReviews';
import { Star } from 'lucide-react';

const AdminGoogleReviews = () => {
  const { toast } = useToast();
  const { data: settings } = useGoogleReviewsSettings();
  const { data: reviews } = useGoogleReviews();
  const updateSettings = useUpdateGoogleReviewsSettings();
  const fetchReviews = useFetchGoogleReviews();
  const toggleVisibility = useToggleReviewVisibility();
  const togglePin = useToggleReviewPin();

  const [placeId, setPlaceId] = useState(settings?.place_id || '');
  const [reviewsToShow, setReviewsToShow] = useState(settings?.reviews_to_show || 5);
  const [minRating, setMinRating] = useState(settings?.min_rating || 4);
  const [googleReviewsUrl, setGoogleReviewsUrl] = useState(settings?.google_reviews_url || '');
  const [autoRefresh, setAutoRefresh] = useState<boolean>(settings?.auto_refresh_enabled ?? true);

  React.useEffect(() => {
    if (settings) {
      setPlaceId(settings.place_id || '');
      setReviewsToShow(settings.reviews_to_show || 5);
      setMinRating(settings.min_rating || 4);
      setGoogleReviewsUrl(settings.google_reviews_url || '');
      setAutoRefresh(settings.auto_refresh_enabled ?? true);
    }
  }, [settings]);

  const handleSaveSettings = async () => {
    if (!settings) return;

    try {
      await updateSettings.mutateAsync({
        id: settings.id,
        place_id: placeId,
        reviews_to_show: reviewsToShow,
        min_rating: minRating,
        google_reviews_url: googleReviewsUrl,
        auto_refresh_enabled: autoRefresh,
      });

      toast({
        title: 'Settings saved',
        description: 'Google Reviews settings updated successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save settings',
        variant: 'destructive',
      });
    }
  };

  const handleFetchReviews = async () => {
    try {
      await fetchReviews.mutateAsync();
      toast({
        title: 'Reviews fetched',
        description: 'Successfully fetched latest reviews from Google',
      });
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to fetch reviews. Please check your Google API configuration.';
      toast({
        title: 'Error fetching reviews',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleToggleVisibility = async (id: string, currentState: boolean) => {
    try {
      await toggleVisibility.mutateAsync({ id, is_hidden: !currentState });
      toast({
        title: currentState ? 'Review hidden' : 'Review visible',
        description: `Review ${currentState ? 'hidden from' : 'visible on'} public pages`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update review visibility',
        variant: 'destructive',
      });
    }
  };

  const handleTogglePin = async (id: string, currentState: boolean) => {
    try {
      await togglePin.mutateAsync({ id, is_pinned: !currentState });
      toast({
        title: currentState ? 'Review unpinned' : 'Review pinned',
        description: `Review ${currentState ? 'unpinned' : 'pinned to top'}`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to pin review',
        variant: 'destructive',
      });
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-foreground">Google Reviews Settings</h2>
        <p className="text-muted-foreground mt-2">
          Configure and manage Google Business reviews integration
        </p>
      </div>

      {/* Settings Card */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-6">Configuration</h3>
        
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="placeId">Google Place ID *</Label>
            <Input
              id="placeId"
              value={placeId}
              onChange={(e) => setPlaceId(e.target.value)}
              placeholder="ChIJN1t_tDeuEmsRUsoyG83frY4"
            />
            <p className="text-sm text-muted-foreground">
              Find your Place ID at{' '}
              <a
                href="https://developers.google.com/maps/documentation/places/web-service/place-id"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Google Place ID Finder
              </a>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="googleUrl">Google Reviews URL</Label>
            <Input
              id="googleUrl"
              value={googleReviewsUrl}
              onChange={(e) => setGoogleReviewsUrl(e.target.value)}
              placeholder="https://www.google.com/maps/place/..."
            />
            <p className="text-sm text-muted-foreground">
              Link to your Google Business profile reviews page
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="reviewsToShow">Reviews to Show</Label>
              <Input
                id="reviewsToShow"
                type="number"
                min="1"
                max="20"
                value={reviewsToShow}
                onChange={(e) => setReviewsToShow(Number(e.target.value))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="minRating">Minimum Rating Filter</Label>
              <Input
                id="minRating"
                type="number"
                min="1"
                max="5"
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="autoRefresh">Auto-Refresh (24 hours)</Label>
              <p className="text-sm text-muted-foreground">
                Automatically fetch new reviews daily
              </p>
            </div>
            <Switch
              id="autoRefresh"
              checked={autoRefresh}
              onCheckedChange={setAutoRefresh}
            />
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleSaveSettings}
              disabled={updateSettings.isPending}
              className="gap-2"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </Button>

            <Button
              variant="outline"
              onClick={handleFetchReviews}
              disabled={fetchReviews.isPending || !placeId}
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${fetchReviews.isPending ? 'animate-spin' : ''}`} />
              Fetch Reviews Now
            </Button>
          </div>

          {settings?.last_fetched_at && (
            <p className="text-sm text-muted-foreground">
              Last fetched: {new Date(settings.last_fetched_at).toLocaleString()}
            </p>
          )}
        </div>
      </Card>

      {/* Reviews Management */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-6">Manage Reviews</h3>
        
        {reviews && reviews.length > 0 ? (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="flex items-start gap-4 p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
              >
                {review.author_photo_url ? (
                  <img
                    src={review.author_photo_url}
                    alt={review.author_name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-lg font-semibold text-primary">
                      {review.author_name.charAt(0)}
                    </span>
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <h4 className="font-semibold text-foreground">
                        {review.author_name}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(review.time)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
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
                  </div>

                  {review.text && (
                    <p className="text-sm text-foreground mb-3 line-clamp-2">
                      {review.text}
                    </p>
                  )}

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleVisibility(review.id, review.is_hidden)}
                      className="gap-2"
                    >
                      {review.is_hidden ? (
                        <>
                          <Eye className="w-4 h-4" />
                          Show
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-4 h-4" />
                          Hide
                        </>
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleTogglePin(review.id, review.is_pinned)}
                      className="gap-2"
                    >
                      {review.is_pinned ? (
                        <>
                          <PinOff className="w-4 h-4" />
                          Unpin
                        </>
                      ) : (
                        <>
                          <Pin className="w-4 h-4" />
                          Pin
                        </>
                      )}
                    </Button>

                    {review.is_hidden && (
                      <Badge variant="secondary">Hidden</Badge>
                    )}
                    {review.is_pinned && (
                      <Badge variant="default">Pinned</Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">
            No reviews fetched yet. Configure your Place ID and click "Fetch Reviews Now"
          </p>
        )}
      </Card>
    </div>
  );
};

export default AdminGoogleReviews;