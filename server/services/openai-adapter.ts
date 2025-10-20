import { z } from "zod";
import { 
  AIAnalysisOutputSchema, 
  type AIAnalysisOutput, 
  type TrendDataInput,
  GroqAPIError,
  GroqParseError,
  GroqValidationError
} from "./groq-service";

/**
 * OpenAI Adapter
 * Provides OpenAI-based trend analysis with the same standardized output as Groq
 */

class OpenAIAdapter {
  private readonly SYSTEM_PROMPT = "You are an expert trend analyst. Respond only with valid JSON.";
  private readonly BASE_URL = "https://api.openai.com/v1/chat/completions";
  private readonly DEFAULT_MODEL = "gpt-4o-mini"; // Cost-effective option

  /**
   * Build the standardized prompt (same as Groq service)
   */
  private buildPrompt(trendData: TrendDataInput): string {
    let prompt = `
Analyze the following trend data and provide comprehensive insights in JSON format.

Trend Information:
- Name: {{TREND_NAME}}
- Search Term: {{SEARCH_TERM}}
- Category: {{CATEGORY}}
- Description: {{DESCRIPTION}}

Recent Data Points:
{{RECENT_DATA}}

Please analyze this trend and provide your response in the following JSON structure:
{
  "summary": "A concise 2-3 sentence summary of the trend",
  "sentiment": "positive|negative|neutral|mixed",
  "sentimentScore": -1.0 to 1.0,
  "predictions": [
    {
      "timeframe": "e.g., 1 week, 1 month, 3 months",
      "prediction": "Specific prediction for this timeframe",
      "confidence": 0.0 to 1.0
    }
  ],
  "insights": {
    "keyDrivers": ["List of factors driving this trend"],
    "risks": ["Potential risks or challenges"],
    "opportunities": ["Opportunities to leverage"],
    "marketContext": "Brief market context and positioning"
  },
  "confidence": 0.0 to 1.0
}

Ensure all numeric values are within the specified ranges and provide at least 2-3 predictions for different timeframes.
`;

    // Replace placeholders
    prompt = prompt.replace('{{TREND_NAME}}', trendData.name);
    prompt = prompt.replace('{{SEARCH_TERM}}', trendData.searchTerm);
    prompt = prompt.replace('{{CATEGORY}}', trendData.category || 'General');
    prompt = prompt.replace('{{DESCRIPTION}}', trendData.description || 'No description provided');

    // Format recent data points
    let recentDataText = 'No recent data available';
    if (trendData.recentData && trendData.recentData.length > 0) {
      recentDataText = trendData.recentData.map((data, idx) => {
        return `${idx + 1}. ${data.title}
   Source: ${data.source}
   Value: ${data.value}
   Mentions: ${data.mentions}
   ${data.content ? `Content: ${data.content.substring(0, 200)}...` : ''}
   ${data.sentiment ? `Sentiment: ${data.sentiment}` : ''}
   ${data.publishedAt ? `Date: ${data.publishedAt.toISOString().split('T')[0]}` : ''}`;
      }).join('\n\n');
    }

    prompt = prompt.replace('{{RECENT_DATA}}', recentDataText);

    return prompt;
  }

  /**
   * Analyze trend data using OpenAI API
   */
  async analyzeTrend(trendData: TrendDataInput, apiKey: string): Promise<AIAnalysisOutput> {
    const startTime = Date.now();

    try {
      // Build the prompt
      const prompt = this.buildPrompt(trendData);

      // Call OpenAI API
      let response: Response | undefined;
      try {
        response = await fetch(this.BASE_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: this.DEFAULT_MODEL,
            messages: [
              {
                role: "system",
                content: this.SYSTEM_PROMPT
              },
              {
                role: "user",
                content: prompt
              }
            ],
            temperature: 0.3,
            max_tokens: 2000,
            response_format: { type: "json_object" }
          })
        });
      } catch (apiError: any) {
        throw new GroqAPIError(
          apiError?.message || "OpenAI API request failed",
          response?.status
        );
      }

      if (!response.ok) {
        const errorBody = await response.text();
        throw new GroqAPIError(
          `OpenAI API error: ${errorBody}`,
          response.status
        );
      }

      const completion = await response.json();
      const responseText = completion.choices?.[0]?.message?.content;

      if (!responseText) {
        throw new GroqAPIError("Empty response from OpenAI API");
      }

      // Parse JSON response
      let rawAnalysis: any;
      try {
        rawAnalysis = JSON.parse(responseText);
      } catch (parseError) {
        throw new GroqParseError(
          "Failed to parse OpenAI response as JSON",
          responseText
        );
      }

      // Validate using Zod schema
      const processingTime = Date.now() - startTime;
      const analysisWithMetadata = {
        ...rawAnalysis,
        metadata: {
          model: this.DEFAULT_MODEL,
          tokensUsed: completion.usage?.total_tokens,
          processingTime
        }
      };

      try {
        const validatedAnalysis = AIAnalysisOutputSchema.parse(analysisWithMetadata);
        return validatedAnalysis;
      } catch (validationError) {
        if (validationError instanceof z.ZodError) {
          throw new GroqValidationError(
            "OpenAI response validation failed",
            validationError
          );
        }
        throw validationError;
      }
    } catch (error) {
      // Re-throw specific errors for caller to handle
      if (error instanceof GroqAPIError || 
          error instanceof GroqParseError || 
          error instanceof GroqValidationError) {
        throw error;
      }
      
      // Wrap unexpected errors
      console.error("Unexpected error in OpenAI adapter:", error);
      throw new Error(`OpenAI adapter failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

// Export singleton instance
export const openaiAdapter = new OpenAIAdapter();
