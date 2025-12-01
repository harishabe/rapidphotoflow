import { pipeline, env } from '@xenova/transformers';
import fs from 'fs/promises';
import path from 'path';
import { EventCategory, EVENT_CATEGORIES } from '../classification.model.js';

// Category info mapping
const CATEGORY_INFO: Record<EventCategory, { label: string; emoji: string }> = {
  birthday: { label: 'Birthday', emoji: '🎂' },
  wedding: { label: 'Wedding', emoji: '💒' },
  vacation: { label: 'Vacation', emoji: '🏖️' },
  party: { label: 'Party', emoji: '🎉' },
  office_event: { label: 'Office Event', emoji: '💼' },
  travel: { label: 'Travel', emoji: '✈️' },
  family: { label: 'Family', emoji: '👨‍👩‍👧‍👦' },
  sports: { label: 'Sports', emoji: '⚽' },
  concert: { label: 'Concert', emoji: '🎵' },
  graduation: { label: 'Graduation', emoji: '🎓' },
  holiday: { label: 'Holiday', emoji: '🎄' },
  outdoor: { label: 'Outdoor', emoji: '🌲' },
  food: { label: 'Food', emoji: '🍕' },
  portrait: { label: 'Portrait', emoji: '📷' },
  landscape: { label: 'Landscape', emoji: '🏔️' },
  other: { label: 'Other', emoji: '📁' },
};

// Disable local model files (use CDN)
env.allowLocalModels = false;
env.allowRemoteModels = true;

// Category text prompts for CLIP - using more descriptive and specific labels
const CATEGORY_PROMPTS: Record<EventCategory, string[]> = {
  birthday: ['birthday party', 'birthday cake', 'birthday celebration', 'birthday candles', 'birthday decorations', 'birthday', 'party with cake'],
  wedding: ['wedding ceremony', 'wedding dress', 'wedding cake', 'wedding reception', 'bride and groom', 'wedding', 'bride', 'groom', 'wedding party'],
  vacation: ['beach vacation', 'tropical resort', 'vacation destination', 'holiday beach', 'resort hotel', 'vacation', 'beach', 'tropical beach', 'resort'],
  party: ['party celebration', 'party decorations', 'party people', 'celebration event', 'party atmosphere', 'party', 'celebration', 'festive party'],
  office_event: ['office meeting', 'corporate event', 'business conference', 'office gathering', 'professional meeting', 'working in office', 'working at office', 'office work', 'workplace', 'office environment', 'business office', 'professional workspace', 'office', 'business meeting', 'corporate office'],
  travel: ['travel destination', 'tourist attraction', 'landmark', 'travel photography', 'sightseeing', 'travel', 'tourist', 'landmark', 'sightseeing'],
  family: ['family gathering', 'family portrait', 'family members', 'family photo', 'family together', 'family', 'family group', 'family reunion'],
  sports: ['sports event', 'athletic activity', 'sports game', 'sports competition', 'sports team', 'sports', 'athletic', 'sporting event'],
  concert: ['music concert', 'live performance', 'music festival', 'concert stage', 'musical event', 'concert', 'music performance', 'live music'],
  graduation: ['graduation ceremony', 'graduation cap', 'graduation gown', 'academic graduation', 'graduation day', 'graduation', 'graduation ceremony'],
  holiday: ['holiday celebration', 'christmas', 'thanksgiving', 'holiday decorations', 'holiday gathering', 'holiday', 'christmas celebration', 'thanksgiving dinner'],
  outdoor: ['outdoor nature', 'park', 'hiking', 'camping', 'outdoor scenery', 'outdoor', 'nature', 'park scenery', 'hiking trail'],
  food: ['food photography', 'restaurant food', 'cooking', 'delicious meal', 'food dish', 'food', 'restaurant', 'meal', 'cooking'],
  portrait: ['portrait photography', 'person portrait', 'headshot', 'portrait photo', 'portrait picture', 'portrait', 'person photo', 'headshot'],
  landscape: ['landscape photography', 'scenic view', 'nature landscape', 'mountain landscape', 'landscape scenery', 'landscape', 'scenic', 'mountain view'],
  other: ['general photo', 'miscellaneous', 'other category', 'uncategorized', 'other'],
};

class CLIPClassificationService {
  private classifier: any = null;
  private initialized = false;

  /**
   * Initialize CLIP model
   */
  async initialize() {
    if (this.initialized) return;

    try {
      console.log('🤖 Initializing CLIP model...');
      
      // Load CLIP zero-shot image classification pipeline
      const { pipeline } = await import('@xenova/transformers');
      
      this.classifier = await pipeline(
        'zero-shot-image-classification',
        'Xenova/clip-vit-base-patch32',
        {
          quantized: true,
          progress_callback: (progress: any) => {
            if (progress.status === 'progress') {
              console.log(`📥 Loading CLIP: ${Math.round(progress.progress * 100)}%`);
            }
          },
        }
      );

      this.initialized = true;
      console.log('✅ CLIP model initialized successfully');
    } catch (error: any) {
      console.error('❌ Failed to initialize CLIP model:', error);
      throw new Error(`CLIP initialization failed: ${error.message}`);
    }
  }

  /**
   * Classify image using CLIP
   */
  async classifyImage(imagePath: string): Promise<{
    category: EventCategory;
    confidence: number;
    tags: string[];
    description: string;
  }> {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      // Prepare labels - use all category prompts for better accuracy
      const labels: string[] = [];
      const labelToCategory: Map<string, EventCategory> = new Map();

      // Add category names and all their prompts as labels
      for (const category of EVENT_CATEGORIES) {
        // Add category name first
        labels.push(category);
        labelToCategory.set(category, category);
        
        // Add all prompts for this category
        for (const prompt of CATEGORY_PROMPTS[category]) {
          if (prompt !== category && !labelToCategory.has(prompt)) {
            labels.push(prompt);
            labelToCategory.set(prompt, category);
          }
        }
      }

      console.log(`🔍 Classifying ${path.basename(imagePath)} with ${labels.length} labels...`);

      // Classify image using zero-shot classification
      const result = await this.classifier(imagePath, labels);
      
      // Handle result format - it should be an array of {label, score}
      const results = Array.isArray(result) ? result : [result];
      
      // Sort by score (highest first) if not already sorted
      const sortedResults = results.sort((a: any, b: any) => {
        const scoreA = a.score || 0;
        const scoreB = b.score || 0;
        return scoreB - scoreA;
      });

      // Get top result
      const topResult = sortedResults[0];
      const topLabel = topResult?.label || '';
      const topScore = topResult?.score || 0;

      // Map label back to category
      let category: EventCategory = 'other';
      if (labelToCategory.has(topLabel)) {
        category = labelToCategory.get(topLabel)!;
      } else {
        // Try fuzzy matching - check if any label contains category keywords
        for (const [label, cat] of labelToCategory.entries()) {
          if (label.toLowerCase().includes(cat) || 
              cat.includes(label.toLowerCase().split(' ')[0])) {
            category = cat;
            break;
          }
        }
      }

      // Get top 3 categories for tags
      const topTags: string[] = [];
      const seenCategories = new Set<EventCategory>();
      
      for (const result of sortedResults.slice(0, 5)) {
        const label = result?.label || '';
        const cat = labelToCategory.get(label);
        if (cat && !seenCategories.has(cat)) {
          topTags.push(CATEGORY_INFO[cat].label);
          seenCategories.add(cat);
          if (topTags.length >= 3) break;
        }
      }

      const confidence = Math.min(1, Math.max(0, topScore));
      const description = `Classified as ${CATEGORY_INFO[category].label} with ${(confidence * 100).toFixed(1)}% confidence`;

      console.log(`✅ Classified ${path.basename(imagePath)}: ${category} (${(confidence * 100).toFixed(1)}%) - Top labels:`, sortedResults.slice(0, 3).map((r: any) => `${r.label} (${(r.score * 100).toFixed(1)}%)`).join(', '));

      return {
        category,
        confidence,
        tags: topTags.length > 0 ? topTags : [CATEGORY_INFO[category].label],
        description,
      };
    } catch (error: any) {
      console.error(`❌ CLIP classification failed for ${imagePath}:`, error);
      // Return default category on error
      return {
        category: 'other',
        confidence: 0.5,
        tags: ['unclassified'],
        description: `Classification failed: ${error.message}`,
      };
    }
  }


  /**
   * Classify multiple images
   */
  async classifyBatch(imagePaths: string[]): Promise<Array<{
    imagePath: string;
    category: EventCategory;
    confidence: number;
    tags: string[];
    description: string;
  }>> {
    const results = [];
    
    for (const imagePath of imagePaths) {
      try {
        const classification = await this.classifyImage(imagePath);
        results.push({
          imagePath,
          ...classification,
        });
      } catch (error: any) {
        console.error(`Failed to classify ${imagePath}:`, error);
        results.push({
          imagePath,
          category: 'other' as EventCategory,
          confidence: 0,
          tags: ['error'],
          description: `Classification failed: ${error.message}`,
        });
      }
    }

    return results;
  }
}

export const clipClassificationService = new CLIPClassificationService();

