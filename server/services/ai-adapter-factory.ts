import { groqService, TrendDataInput, AIAnalysisOutput } from "./groq-service";
import type { IStorage } from "../storage";
import { decryptAPIKey } from "../utils/crypto";

/**
 * AI Adapter Factory
 * Routes AI analysis requests to the appropriate provider based on user's API keys
 * Falls back to subsidized Groq if no user keys are available
 */

export interface AIProvider {
  type: string;
  isSubsidized: boolean;
}

export class AIAdapterFactory {
  constructor(private storage: IStorage) {}

  /**
   * Get the AI provider for a user
   * Priority: User's own AI key > Subsidized Groq
   * Returns only provider type and subsidization status (no keys)
   */
  async getProviderForUser(userId: number): Promise<AIProvider> {
    // Check if user has any AI provider keys
    const userApiKeys = await this.storage.getUserAPIKeys(userId);
    
    // Filter for AI provider keys that are enabled
    const aiProviderKeys = userApiKeys.filter(key => 
      ['groq', 'openai', 'anthropic', 'google-gemini'].includes(key.apiType) &&
      key.enabled
    );

    // If user has AI provider keys, prioritize in order: OpenAI, Anthropic, Groq, Google Gemini
    const priorityOrder = ['openai', 'anthropic', 'groq', 'google-gemini'];
    
    for (const providerType of priorityOrder) {
      const providerKey = aiProviderKeys.find(key => key.apiType === providerType);
      if (providerKey) {
        return {
          type: providerType,
          isSubsidized: false
        };
      }
    }

    // Fall back to subsidized Groq
    return {
      type: 'groq',
      isSubsidized: true
    };
  }

  /**
   * Get decrypted API key for a user's AI provider
   * Internal method - decrypted key stays in local scope only
   */
  private async getDecryptedKeyForProvider(userId: number, providerType: string): Promise<string | null> {
    const userApiKeys = await this.storage.getUserAPIKeys(userId);
    const providerKey = userApiKeys.find(key => key.apiType === providerType && key.enabled);
    
    if (!providerKey) {
      return null;
    }

    return decryptAPIKey(providerKey.encryptedKey);
  }

  /**
   * Analyze trend data using the appropriate AI provider
   */
  async analyzeTrend(
    userId: number,
    trendData: TrendDataInput
  ): Promise<{ analysis: AIAnalysisOutput; provider: AIProvider }> {
    const provider = await this.getProviderForUser(userId);

    let analysis: AIAnalysisOutput;

    switch (provider.type) {
      case 'groq':
        if (provider.isSubsidized) {
          // Use subsidized Groq service
          analysis = await groqService.analyzeTrend(trendData);
        } else {
          // Use user's Groq key - decrypt it in local scope only
          const decryptedKey = await this.getDecryptedKeyForProvider(userId, 'groq');
          if (!decryptedKey) {
            throw new Error('User Groq key not found');
          }
          
          const { GroqService } = await import("./groq-service");
          const userGroqService = new GroqService(decryptedKey);
          analysis = await userGroqService.analyzeTrend(trendData);
        }
        break;

      case 'openai':
        // Import and use OpenAI adapter - decrypt key in local scope only
        const decryptedOpenAIKey = await this.getDecryptedKeyForProvider(userId, 'openai');
        if (!decryptedOpenAIKey) {
          throw new Error('User OpenAI key not found');
        }
        
        const { openaiAdapter } = await import("./openai-adapter");
        analysis = await openaiAdapter.analyzeTrend(trendData, decryptedOpenAIKey);
        break;

      case 'anthropic':
        // Future: Import and use Anthropic adapter
        throw new Error('Anthropic adapter not yet implemented');

      case 'google-gemini':
        // Future: Import and use Google Gemini adapter
        throw new Error('Google Gemini adapter not yet implemented');

      default:
        throw new Error(`Unknown AI provider: ${provider.type}`);
    }

    return { analysis, provider };
  }

  /**
   * Update last used timestamp for user's AI provider key
   */
  async recordProviderUsage(userId: number, provider: AIProvider): Promise<void> {
    if (!provider.isSubsidized) {
      // Update last used timestamp for the user's API key
      const userApiKeys = await this.storage.getUserAPIKeys(userId);
      const providerKey = userApiKeys.find(key => key.apiType === provider.type);
      
      if (providerKey) {
        await this.storage.updateUserAPIKey(providerKey.id, {
          lastUsed: new Date(),
          requestCount: (providerKey.requestCount || 0) + 1
        });
      }
    }
  }
}

// Export singleton instance (will be initialized with storage in routes)
export let aiAdapterFactory: AIAdapterFactory;

export function initializeAIAdapterFactory(storage: IStorage) {
  aiAdapterFactory = new AIAdapterFactory(storage);
}
