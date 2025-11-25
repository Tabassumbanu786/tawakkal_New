import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { fromCurrency = 'INR', toCurrency = 'USD' } = await req.json().catch(() => ({}));

    // Check for cached rate
    const { data: cachedRate, error: cacheError } = await supabase
      .from('exchange_rates')
      .select('*')
      .eq('from_currency', fromCurrency)
      .eq('to_currency', toCurrency)
      .gte('expires_at', new Date().toISOString())
      .single();

    if (!cacheError && cachedRate) {
      console.log('Using cached exchange rate:', cachedRate.rate);
      return new Response(
        JSON.stringify({
          success: true,
          rate: parseFloat(cachedRate.rate),
          cached: true,
          fetchedAt: cachedRate.fetched_at,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch new rate from ExchangeRate-API (free tier, no API key needed)
    console.log(`Fetching fresh exchange rate for ${fromCurrency} to ${toCurrency}`);
    const apiUrl = `https://api.exchangerate-api.com/v4/latest/${fromCurrency}`;
    
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`ExchangeRate API returned ${response.status}`);
    }

    const data = await response.json();
    const rate = data.rates[toCurrency];

    if (!rate) {
      throw new Error(`Rate not found for ${toCurrency}`);
    }

    // Cache the new rate for 1 hour
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now

    await supabase
      .from('exchange_rates')
      .upsert({
        from_currency: fromCurrency,
        to_currency: toCurrency,
        rate: rate,
        fetched_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
      }, {
        onConflict: 'from_currency,to_currency'
      });

    console.log('Fresh exchange rate fetched and cached:', rate);

    return new Response(
      JSON.stringify({
        success: true,
        rate: parseFloat(rate),
        cached: false,
        fetchedAt: now.toISOString(),
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error fetching exchange rate:', error);

    // Try to return last cached rate even if expired
    try {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      );

      const { data: lastRate } = await supabase
        .from('exchange_rates')
        .select('*')
        .eq('from_currency', 'INR')
        .eq('to_currency', 'USD')
        .order('fetched_at', { ascending: false })
        .limit(1)
        .single();

      if (lastRate) {
        console.log('Using expired cached rate as fallback');
        return new Response(
          JSON.stringify({
            success: true,
            rate: parseFloat(lastRate.rate),
            cached: true,
            expired: true,
            fetchedAt: lastRate.fetched_at,
            warning: 'Using expired cached rate due to API failure',
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    } catch (fallbackError) {
      console.error('Fallback also failed:', fallbackError);
    }

    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        fallbackRate: 0.012, // Emergency fallback ~83 INR = 1 USD
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
