import Groq from "groq-sdk";
import { z } from "zod";

// Zod schema for robust validation of AI analysis output
export const PredictionSchema = z.object({
  timeframe: z.string().min(1),
  prediction: z.string().min(1),
  confidence: z.number().min(0).max(1)
});

export const InsightsSchema = z.object({
  keyDrivers: z.array(z.string()),
  risks: z.array(z.string()),
  opportunities: z.array(z.string()),
  marketContext: z.string()
});

export const AIAnalysisOutputSchema = z.object({
  summary: z.string().min(10),
  sentiment: z.enum(['positive', 'negative', 'neutral', 'mixed']),
  sentimentScore: z.number().min(-1).max(1),
  predictions: z.array(PredictionSchema).min(1),
  insights: InsightsSchema,
  confidence: z.number().min(0).max(1),
  metadata: z.object({
    model: z.string(),
    tokensUsed: z.number().optional(),
    processingTime: z.number()
  }).optional()
});

export type AIAnalysisOutput = z.infer<typeof AIAnalysisOutputSchema>;

// Custom error types for better error differentiation
export class GroqAPIError extends Error {
  constructor(message: string, public readonly statusCode?: number) {
    super(message);
    this.name = 'GroqAPIError';
  }
}

export class GroqValidationError extends Error {
  constructor(message: string, public readonly validationErrors: z.ZodError) {
    super(message);
    this.name = 'GroqValidationError';
  }
}

export class GroqParseError extends Error {
  constructor(message: string, public readonly rawResponse: string) {
    super(message);
    this.name = 'GroqParseError';
  }
}

// Trend data input structure
export interface TrendDataInput {
  name: string;
  searchTerm: string;
  category?: string;
  description?: string;
  recentData?: Array<{
    title: string;
    content?: string;
    value: string;
    mentions: number;
    sentiment?: string;
    publishedAt?: Date;
    source: string;
  }>;
}

const STANDARDIZED_PROMPT_TEMPLATE = `You are an expert trend analyst. Analyze the following trend data and provide comprehensive insights.

Trend Information:
- Name: {{TREND_NAME}}
- Search Term: {{SEARCH_TERM}}
- Category: {{CATEGORY}}
- Description: {{DESCRIPTION}}

Recent Data Points:
{{RECENT_DATA}}

Please analyze this trend and provide a structured JSON response with the following format:
{
  "summary": "A concise 2-3 sentence summary of the trend's current state and direction",
  "sentiment": "positive|negative|neutral|mixed",
  "sentimentScore": <number between -1.0 and 1.0>,
  "predictions": [
    {
      "timeframe": "1 week|1 month|3 months",
      "prediction": "Specific prediction for this timeframe",
      "confidence": <number between 0.0 and 1.0>
    }
  ],
  "insights": {
    "keyDrivers": ["Array of main factors driving this trend"],
    "risks": ["Potential risks or negative factors"],
    "opportunities": ["Potential opportunities or positive factors"],
    "marketContext": "Brief context about the market/environment"
  },
  "confidence": <number between 0.0 and 1.0 for overall analysis confidence>
}

Important:
- Be specific and data-driven
- Use the recent data points to support your analysis
- Provide actionable insights
- Rate confidence honestly based on available data
- Respond ONLY with valid JSON, no additional text`;

export class GroqService {
  private groq: Groq;
  private model: string = "llama-3.1-70b-versatile"; // Fast and high-quality model

  constructor(apiKey?: string) {
    const key = apiKey || process.env.GROQ_API_KEY;
    if (!key) {
      throw new Error("Groq API key not found. Please set GROQ_API_KEY environment variable.");
    }
    this.groq = new Groq({ apiKey: key });
  }

  /**
   * Analyzes trend data and returns structured insights
   */
  async analyzeTrend(trendData: TrendDataInput): Promise<AIAnalysisOutput> {
    const startTime = Date.now();

    try {
      // Build the prompt with actual data
      const prompt = this.buildPrompt(trendData);

      // Call Groq API
      let completion;
      try {
        completion = await this.groq.chat.completions.create({
          model: this.model,
          messages: [
            {
              role: "system",
              content: "You are an expert trend analyst. Respond only with valid JSON."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.3, // Lower temperature for more consistent output
          max_tokens: 2000,
          response_format: { type: "json_object" } // Ensure JSON response
        });
      } catch (apiError: any) {
        // Differentiate API errors
        const statusCode = apiError?.status || apiError?.statusCode;
        throw new GroqAPIError(
          apiError?.message || "Groq API request failed",
          statusCode
        );
      }

      const responseText = completion.choices[0]?.message?.content;
      if (!responseText) {
        throw new GroqAPIError("Empty response from Groq API");
      }

      // Parse JSON response
      let rawAnalysis: any;
      try {
        rawAnalysis = JSON.parse(responseText);
      } catch (parseError) {
        throw new GroqParseError(
          "Failed to parse Groq response as JSON",
          responseText
        );
      }

      // Validate using Zod schema
      const processingTime = Date.now() - startTime;
      const analysisWithMetadata = {
        ...rawAnalysis,
        metadata: {
          model: this.model,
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
            "AI response validation failed",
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
      console.error("Unexpected error in Groq service:", error);
      throw new Error(`Groq service failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Build the prompt with actual trend data
   */
  private buildPrompt(trendData: TrendDataInput): string {
    let prompt = STANDARDIZED_PROMPT_TEMPLATE;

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

}

// Export singleton instance using env variable
export const groqService = new GroqService();
