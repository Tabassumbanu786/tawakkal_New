import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface GooglePlaceReview {
  author_name: string;
  author_url?: string;
  language?: string;
  profile_photo_url?: string;
  rating: number;
  relative_time_description: string;
  text: string;
  time: number;
}

interface GooglePlacesResponse {
  result: {
    reviews?: GooglePlaceReview[];
  };
  status: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get settings from database
    const { data: settings, error: settingsError } = await supabaseClient
      .from('google_reviews_settings')
      .select('*')
      .single();

    if (settingsError || !settings) {
      throw new Error('Google Reviews settings not configured');
    }

    if (!settings.place_id) {
      return new Response(
        JSON.stringify({ error: 'Place ID not configured' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get('GOOGLE_PLACES_API_KEY');
    if (!apiKey) {
      throw new Error('Google Places API key not configured');
    }

    console.log('Using Place ID:', settings.place_id);
    console.log('API Key exists:', !!apiKey, 'Length:', apiKey.length);

    // Fetch reviews from Google Places API
    const placesUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${settings.place_id}&fields=reviews,url&key=${apiKey}`;
    
    console.log('Fetching from Google Places API...');
    const response = await fetch(placesUrl);
    const data: GooglePlacesResponse = await response.json();

    console.log('Google API Response Status:', data.status);
    if (data.status !== 'OK') {
      console.error('Google Places API error:', data.status);
      console.error('Full response:', JSON.stringify(data));
      
      // Provide user-friendly error messages
      let errorMessage = `Google Places API error: ${data.status}`;
      if (data.status === 'REQUEST_DENIED') {
        errorMessage = 'Google Places API access denied. Please ensure billing is enabled on your Google Cloud Project and the API key has the necessary permissions.';
      } else if (data.status === 'INVALID_REQUEST') {
        errorMessage = 'Invalid Place ID. Please check the Place ID in settings.';
      }
      
      return new Response(
        JSON.stringify({ 
          error: errorMessage,
          status: data.status,
          placeId: settings.place_id
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const reviews = data.result.reviews || [];

    // Clear existing reviews cache
    await supabaseClient
      .from('google_reviews_cache')
      .delete()
      .gte('id', '00000000-0000-0000-0000-000000000000');

    // Insert new reviews
    if (reviews.length > 0) {
      const reviewsToInsert = reviews.map((review) => ({
        google_review_id: `${settings.place_id}_${review.time}`,
        author_name: review.author_name,
        author_photo_url: review.profile_photo_url || null,
        rating: review.rating,
        text: review.text || null,
        time: review.time,
        relative_time_description: review.relative_time_description,
        is_hidden: false,
        is_pinned: false,
      }));

      const { error: insertError } = await supabaseClient
        .from('google_reviews_cache')
        .insert(reviewsToInsert);

      if (insertError) {
        console.error('Error inserting reviews:', insertError);
        throw insertError;
      }
    }

    // Update last fetched timestamp
    await supabaseClient
      .from('google_reviews_settings')
      .update({ last_fetched_at: new Date().toISOString() })
      .eq('id', settings.id);

    console.log(`Successfully fetched and cached ${reviews.length} reviews`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        count: reviews.length,
        message: `Fetched ${reviews.length} reviews` 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error fetching Google reviews:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});