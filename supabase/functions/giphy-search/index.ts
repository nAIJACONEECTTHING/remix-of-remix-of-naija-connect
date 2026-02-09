import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const GIPHY_API_KEY = Deno.env.get('GIPHY_API_KEY');
    
    if (!GIPHY_API_KEY) {
      throw new Error('GIPHY_API_KEY not configured');
    }

    const url = new URL(req.url);
    const query = url.searchParams.get('q');
    const trending = url.searchParams.get('trending');
    const limit = url.searchParams.get('limit') || '25';
    const offset = url.searchParams.get('offset') || '0';

    let giphyUrl: string;

    if (trending === 'true' || !query) {
      // Get trending GIFs
      giphyUrl = `https://api.giphy.com/v1/gifs/trending?api_key=${GIPHY_API_KEY}&limit=${limit}&offset=${offset}&rating=pg-13`;
    } else {
      // Search GIFs
      giphyUrl = `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_API_KEY}&q=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}&rating=pg-13`;
    }

    const response = await fetch(giphyUrl);
    const data = await response.json();

    // Transform to simpler format
    const gifs = data.data.map((gif: any) => ({
      id: gif.id,
      title: gif.title,
      url: gif.images.fixed_height.webp || gif.images.fixed_height.url,
      preview: gif.images.fixed_height_small.webp || gif.images.fixed_height_small.url,
      width: parseInt(gif.images.fixed_height.width),
      height: parseInt(gif.images.fixed_height.height),
      mp4: gif.images.fixed_height.mp4,
    }));

    return new Response(
      JSON.stringify({ 
        gifs,
        pagination: data.pagination,
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Giphy search error:', errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500, 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json'
        } 
      }
    );
  }
});
