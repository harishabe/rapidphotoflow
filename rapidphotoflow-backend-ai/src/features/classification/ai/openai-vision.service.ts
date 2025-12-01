import OpenAI from 'openai';
import { ClassificationResult, EVENT_CATEGORIES, EventCategory } from '../classification.model.js';

// OpenAI client singleton
let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}

// System prompt for event classification
const CLASSIFICATION_PROMPT = `You are an expert image classifier specializing in event and occasion recognition. 
Analyze the provided image and classify it into one of these event categories:

Categories:
- birthday: Birthday parties, birthday cakes, birthday decorations
- wedding: Weddings, engagement parties, bridal events
- vacation: Beach trips, resorts, relaxation settings
- party: General parties, celebrations, gatherings
- office_event: Corporate events, meetings, office parties, conferences
- travel: Tourism, landmarks, sightseeing, airports, travel destinations
- family: Family gatherings, family portraits, home settings
- sports: Sports events, athletic activities, games
- concert: Music concerts, performances, festivals
- graduation: Graduation ceremonies, academic events
- holiday: Christmas, Thanksgiving, Easter, cultural holidays
- outdoor: Nature, parks, hiking, camping (not travel-specific)
- food: Food photography, restaurants, cooking
- portrait: Individual or group portraits, professional photos
- landscape: Scenic views, nature photography
- other: Images that don't fit other categories

Respond ONLY with a valid JSON object (no markdown, no code blocks) in this exact format:
{
  "category": "<one of the categories above>",
  "confidence": <number between 0 and 1>,
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "description": "<brief description of what's in the image>",
  "objects": ["object1", "object2", "object3"],
  "colors": ["color1", "color2", "color3"],
  "mood": "<overall mood/atmosphere of the image>"
}

Be accurate and confident in your classification. If unsure, use "other" with lower confidence.`;

export interface ClassifyImageOptions {
  imageUrl?: string;
  imageBase64?: string;
  model?: 'gpt-4o' | 'gpt-4o-mini' | 'gpt-4-turbo';
  maxTokens?: number;
}

/**
 * Classify an image using OpenAI Vision (GPT-4o)
 */
export async function classifyImage(options: ClassifyImageOptions): Promise<ClassificationResult> {
  const { 
    imageUrl, 
    imageBase64, 
    model = 'gpt-4o',
    maxTokens = 1000 
  } = options;

  if (!imageUrl && !imageBase64) {
    throw new Error('Either imageUrl or imageBase64 must be provided');
  }

  const client = getOpenAIClient();
  const startTime = Date.now();

  try {
    // Prepare the image content
    const imageContent: OpenAI.Chat.Completions.ChatCompletionContentPartImage = imageUrl
      ? { type: 'image_url', image_url: { url: imageUrl, detail: 'high' } }
      : { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}`, detail: 'high' } };

    // Call OpenAI Vision API
    const response = await client.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: CLASSIFICATION_PROMPT,
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Classify this image:' },
            imageContent,
          ],
        },
      ],
      max_tokens: maxTokens,
      temperature: 0.1, // Low temperature for consistent results
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response content from OpenAI');
    }

    // Parse the JSON response
    const parsed = parseAIResponse(content);
    
    // Validate category
    const category = validateCategory(parsed.category);

    return {
      category,
      confidence: Math.min(1, Math.max(0, parsed.confidence || 0.5)),
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 10) : [],
      description: parsed.description || '',
      objects: Array.isArray(parsed.objects) ? parsed.objects.slice(0, 10) : [],
      colors: Array.isArray(parsed.colors) ? parsed.colors.slice(0, 5) : [],
      mood: parsed.mood || '',
      rawResponse: content,
    };
  } catch (error: any) {
    console.error('OpenAI Vision classification error:', error);
    throw new Error(`Classification failed: ${error.message}`);
  }
}

/**
 * Parse AI response, handling potential JSON issues
 */
function parseAIResponse(content: string): any {
  // Try to extract JSON from the response
  let jsonString = content.trim();
  
  // Remove markdown code blocks if present
  if (jsonString.startsWith('```')) {
    jsonString = jsonString.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
  }

  try {
    return JSON.parse(jsonString);
  } catch (e) {
    // Try to find JSON object in the response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e2) {
        console.error('Failed to parse JSON from response:', content);
        throw new Error('Invalid JSON response from AI');
      }
    }
    throw new Error('No valid JSON found in AI response');
  }
}

/**
 * Validate and normalize category
 */
function validateCategory(category: string): EventCategory {
  const normalized = category?.toLowerCase().replace(/[^a-z_]/g, '') as EventCategory;
  
  if (EVENT_CATEGORIES.includes(normalized)) {
    return normalized;
  }

  // Map common variations
  const categoryMap: Record<string, EventCategory> = {
    'birthdayparty': 'birthday',
    'weddingceremony': 'wedding',
    'officeevent': 'office_event',
    'corporate': 'office_event',
    'conference': 'office_event',
    'trip': 'travel',
    'tourism': 'travel',
    'nature': 'outdoor',
    'hiking': 'outdoor',
    'music': 'concert',
    'festival': 'concert',
    'christmas': 'holiday',
    'thanksgiving': 'holiday',
    'newyear': 'holiday',
    'familygathering': 'family',
    'reunion': 'family',
  };

  return categoryMap[normalized] || 'other';
}

/**
 * Classify multiple images in batch
 */
export async function classifyImageBatch(
  images: Array<{ id: string; url?: string; base64?: string }>,
  options: Omit<ClassifyImageOptions, 'imageUrl' | 'imageBase64'> = {}
): Promise<Map<string, ClassificationResult | Error>> {
  const results = new Map<string, ClassificationResult | Error>();

  // Process in parallel with concurrency limit
  const concurrency = 5;
  for (let i = 0; i < images.length; i += concurrency) {
    const batch = images.slice(i, i + concurrency);
    const promises = batch.map(async (image) => {
      try {
        const result = await classifyImage({
          imageUrl: image.url,
          imageBase64: image.base64,
          ...options,
        });
        results.set(image.id, result);
      } catch (error: any) {
        results.set(image.id, error);
      }
    });
    await Promise.all(promises);
  }

  return results;
}

/**
 * Get estimated cost for classification
 */
export function estimateCost(imageCount: number, model: string = 'gpt-4o'): {
  inputTokens: number;
  outputTokens: number;
  estimatedCost: number;
} {
  // Approximate token counts per image
  const tokensPerImage = {
    'gpt-4o': { input: 1500, output: 200 },
    'gpt-4o-mini': { input: 1500, output: 200 },
    'gpt-4-turbo': { input: 1500, output: 200 },
  };

  const costs = {
    'gpt-4o': { input: 0.005, output: 0.015 }, // per 1K tokens
    'gpt-4o-mini': { input: 0.00015, output: 0.0006 },
    'gpt-4-turbo': { input: 0.01, output: 0.03 },
  };

  const tokens = tokensPerImage[model as keyof typeof tokensPerImage] || tokensPerImage['gpt-4o'];
  const cost = costs[model as keyof typeof costs] || costs['gpt-4o'];

  const inputTokens = tokens.input * imageCount;
  const outputTokens = tokens.output * imageCount;
  const estimatedCost = (inputTokens / 1000 * cost.input) + (outputTokens / 1000 * cost.output);

  return { inputTokens, outputTokens, estimatedCost };
}

