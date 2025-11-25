const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get client IP from various headers (Cloudflare, AWS, etc.)
    const clientIP = 
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-forwarded-for')?.split(',')[0] ||
      req.headers.get('x-real-ip') ||
      'unknown';

    console.log('Detecting country for IP:', clientIP);

    // Use ip-api.com (free, no key required, 45 req/min limit)
    const response = await fetch(`http://ip-api.com/json/${clientIP}?fields=status,country,countryCode`);
    
    if (!response.ok) {
      throw new Error(`GeoIP API returned ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== 'success') {
      throw new Error('GeoIP lookup failed');
    }

    console.log('Country detected:', data.countryCode, data.country);

    return new Response(
      JSON.stringify({
        success: true,
        countryCode: data.countryCode,
        countryName: data.country,
        isDomestic: data.countryCode === 'IN',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error detecting country:', error);

    // Default to India on error
    return new Response(
      JSON.stringify({
        success: true,
        countryCode: 'IN',
        countryName: 'India',
        isDomestic: true,
        fallback: true,
        warning: 'Failed to detect location, defaulting to India',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
