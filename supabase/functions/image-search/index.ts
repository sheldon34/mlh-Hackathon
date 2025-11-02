import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface RequestBody {
  imageBase64: string;
  userId: string;
}

interface Item {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  type: string;
  category: string;
  location: string;
  user_id: string;
}

interface MatchResult {
  item: Item;
  similarity: number;
  explanation: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');

    if (!geminiApiKey) {
      throw new Error('GEMINI_API_KEY not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const body: RequestBody = await req.json();
    const { imageBase64, userId } = body;

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Image data required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: items, error: itemsError } = await supabase
      .from('items')
      .select('*')
      .eq('status', 'active')
      .not('user_id', 'eq', userId);

    if (itemsError) throw itemsError;

    if (!items || items.length === 0) {
      return new Response(
        JSON.stringify({ matches: [] }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const itemsWithImages = items.filter((item: Item) => item.image_url);

    if (itemsWithImages.length === 0) {
      return new Response(
        JSON.stringify({ matches: [] }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const matches: MatchResult[] = [];

    for (const item of itemsWithImages.slice(0, 10)) {
      try {
        const imageResponse = await fetch(item.image_url!);
        const imageBuffer = await imageResponse.arrayBuffer();
        const itemImageBase64 = btoa(
          String.fromCharCode(...new Uint8Array(imageBuffer))
        );

        const geminiResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${geminiApiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Compare these two images and determine if they show the same item or very similar items. Consider: object type, color, size, distinctive features, brand marks, condition. Respond with a JSON object containing:
{
  "similarity": 0.0 to 1.0 (0 = completely different, 1 = identical),
  "explanation": "Brief explanation of why they match or don't match"
}

Image 1 context: ${item.title} - ${item.description}

Provide only valid JSON, no other text.`,
                    },
                    {
                      inline_data: {
                        mime_type: 'image/jpeg',
                        data: imageBase64,
                      },
                    },
                    {
                      inline_data: {
                        mime_type: 'image/jpeg',
                        data: itemImageBase64,
                      },
                    },
                  ],
                },
              ],
            }),
          }
        );

        if (!geminiResponse.ok) {
          console.error('Gemini API error:', await geminiResponse.text());
          continue;
        }

        const geminiData = await geminiResponse.json();
        const responseText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!responseText) {
          continue;
        }

        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          continue;
        }

        const result = JSON.parse(jsonMatch[0]);

        if (result.similarity >= 0.5) {
          matches.push({
            item,
            similarity: result.similarity,
            explanation: result.explanation,
          });

          if (result.similarity >= 0.7) {
            await supabase.from('matches').upsert(
              {
                lost_item_id: item.type === 'lost' ? item.id : null,
                found_item_id: item.type === 'found' ? item.id : null,
                similarity_score: result.similarity,
                status: 'pending',
              },
              {
                onConflict: 'lost_item_id,found_item_id',
              }
            );
          }
        }
      } catch (error) {
        console.error(`Error processing item ${item.id}:`, error);
        continue;
      }
    }

    matches.sort((a, b) => b.similarity - a.similarity);

    return new Response(
      JSON.stringify({ matches: matches.slice(0, 5) }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});