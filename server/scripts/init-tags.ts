import { db } from '../db';
import { tags } from '../../shared/schema';

// TrndX brand colors and hardcoded palette for MVP
const TAG_COLORS = [
  '#1a1e3f', // Navy (brand color)
  '#ff6b9d', // Vibrant Pink (brand color)
  '#4ecdc4', // Bright Mint (brand color)
  '#3b82f6', // Blue
  '#ef4444', // Red
  '#10b981', // Green
  '#f59e0b', // Amber
  '#8b5cf6', // Purple
  '#f97316', // Orange
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#84cc16', // Lime
];

// Curated default tags (30 + Other) for immediate categorization
const DEFAULT_TAGS = [
  // Technology & Innovation
  { name: 'AI', color: TAG_COLORS[0] },
  { name: 'Tech', color: TAG_COLORS[1] },
  { name: 'Cybersecurity', color: TAG_COLORS[2] },
  { name: 'Blockchain', color: TAG_COLORS[3] },
  { name: 'Gaming', color: TAG_COLORS[4] },
  { name: 'AR/VR', color: TAG_COLORS[5] },
  
  // Business & Economy
  { name: 'Finance', color: TAG_COLORS[6] },
  { name: 'Startups', color: TAG_COLORS[7] },
  { name: 'Marketing', color: TAG_COLORS[8] },
  { name: 'E-commerce', color: TAG_COLORS[9] },
  { name: 'Economy', color: TAG_COLORS[10] },
  
  // Society & Culture
  { name: 'Education', color: TAG_COLORS[11] },
  { name: 'Health', color: TAG_COLORS[0] },
  { name: 'Environment', color: TAG_COLORS[1] },
  { name: 'Politics', color: TAG_COLORS[2] },
  { name: 'Lifestyle', color: TAG_COLORS[3] },
  
  // Media & Content
  { name: 'Social Media', color: TAG_COLORS[4] },
  { name: 'Entertainment', color: TAG_COLORS[5] },
  { name: 'News', color: TAG_COLORS[6] },
  { name: 'Memes', color: TAG_COLORS[7] },
  
  // Industry Sectors
  { name: 'Retail', color: TAG_COLORS[8] },
  { name: 'Automotive', color: TAG_COLORS[9] },
  { name: 'Energy', color: TAG_COLORS[10] },
  { name: 'Manufacturing', color: TAG_COLORS[11] },
  { name: 'Real Estate', color: TAG_COLORS[0] },
  
  // Emerging & Behavioral Trends
  { name: 'Innovation', color: TAG_COLORS[1] },
  { name: 'Consumer Behavior', color: TAG_COLORS[2] },
  { name: 'Demographics', color: TAG_COLORS[3] },
  { name: 'Workforce', color: TAG_COLORS[4] },
  
  // Catch-All
  { name: 'Other', color: TAG_COLORS[5] },
];

export async function initializeDefaultTags() {
  try {
    console.log('Initializing default tags...');
    
    // Check if tags already exist
    const existingTags = await db.select().from(tags);
    if (existingTags.length > 0) {
      console.log('Tags already initialized');
      return;
    }
    
    // Insert default tags
    await db.insert(tags).values(DEFAULT_TAGS);
    console.log(`Successfully initialized ${DEFAULT_TAGS.length} default tags`);
    
  } catch (error) {
    console.error('Error initializing default tags:', error);
    throw error;
  }
}

// Run if called directly
initializeDefaultTags()
  .then(() => {
    console.log('Default tags initialization completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Failed to initialize default tags:', error);
    process.exit(1);
  });