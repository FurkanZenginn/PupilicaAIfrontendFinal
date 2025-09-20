/**
 * AI Service
 * Handles AI-powered features like hints and drug interactions
 */

import { httpClient } from '../client/http-client';
import { API_CONFIG } from '../config/api-config';
import { 
  AiHintRequest, 
  AiHintResponse, 
  DrugInteractionRequest, 
  DrugInteractionResponse,
  AiChatRequest,
  AiChatResponse
} from '../types/api-types';

// Gemini AI integration
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

class AiService {
  private geminiClient: GoogleGenerativeAI | null = null;
  private geminiModel: GenerativeModel | null = null;
  
  constructor() {
    // Initialize Gemini client if API key is available
    this.initializeGeminiClient();
  }
  
  /**
   * Initialize Gemini client if API key is available
   */
  private initializeGeminiClient(): void {
    try {
      const geminiApiKey = process.env.GEMINI_API_KEY;
      if (geminiApiKey) {
        this.geminiClient = new GoogleGenerativeAI(geminiApiKey);
        console.log('✅ Gemini client initialized successfully');
      } else {
        console.log('⚠️  Gemini API key not found. Gemini features will be simulated.');
      }
    } catch (error) {
      console.error('❌ Failed to initialize Gemini client:', error);
    }
  }
  
  /**
   * Get AI-powered diagnosis hint
   */
  async getDiagnosisHint(request: AiHintRequest): Promise<AiHintResponse> {
    const response = await httpClient.post<AiHintResponse>(
      API_CONFIG.ENDPOINTS.AI.DIAGNOSIS_HINT,
      request
    );
    return response.data;
  }

  /**
   * Get AI case analysis
   */
  async getCaseAnalysis(caseId: string, userInput: {
    selectedSymptoms: string[];
    suspectedDiagnoses: string[];
    reasoning?: string;
  }): Promise<{
    analysis: string;
    suggestions: string[];
    confidence: number;
    additionalQuestions: string[];
  }> {
    const response = await httpClient.post<{
      analysis: string;
      suggestions: string[];
      confidence: number;
      additionalQuestions: string[];
    }>(
      API_CONFIG.ENDPOINTS.AI.CASE_ANALYSIS,
      {
        caseId,
        ...userInput
      }
    );
    return response.data;
  }

  /**
   * Check drug interactions
   */
  async checkDrugInteractions(request: DrugInteractionRequest): Promise<DrugInteractionResponse> {
    const response = await httpClient.post<DrugInteractionResponse>(
      API_CONFIG.ENDPOINTS.AI.DRUG_INTERACTIONS,
      request
    );
    return response.data;
  }

  /**
   * Get medication recommendations
   */
  async getMedicationRecommendations(
    caseId: string,
    patientInfo: {
      age: number;
      weight?: number;
      allergies?: string[];
      currentMedications?: string[];
      medicalHistory?: string[];
    }
  ): Promise<{
    recommendations: {
      medication: string;
      dosage: string;
      frequency: string;
      duration: string;
      reasoning: string;
      alternatives: string[];
    }[];
    warnings: string[];
    monitoringRequirements: string[];
  }> {
    const response = await httpClient.post<{
      recommendations: {
        medication: string;
        dosage: string;
        frequency: string;
        duration: string;
        reasoning: string;
        alternatives: string[];
      }[];
      warnings: string[];
      monitoringRequirements: string[];
    }>(
      `${API_CONFIG.ENDPOINTS.AI.CASE_ANALYSIS}/medications`,
      {
        caseId,
        patientInfo
      }
    );
    return response.data;
  }

  /**
   * Get differential diagnosis suggestions
   */
  async getDifferentialDiagnosis(
    symptoms: string[],
    patientInfo: {
      age: number;
      gender: string;
      medicalHistory: string[];
    }
  ): Promise<{
    diagnoses: {
      name: string;
      confidence: number;
      reasoning: string;
      supportingEvidence: string[];
      contradictingEvidence: string[];
    }[];
    suggestedTests: string[];
    redFlags: string[];
  }> {
    const response = await httpClient.post<{
      diagnoses: {
        name: string;
        confidence: number;
        reasoning: string;
        supportingEvidence: string[];
        contradictingEvidence: string[];
      }[];
      suggestedTests: string[];
      redFlags: string[];
    }>(
      `${API_CONFIG.ENDPOINTS.AI.DIAGNOSIS_HINT}/differential`,
      {
        symptoms,
        patientInfo
      }
    );
    return response.data;
  }

  /**
   * Get learning recommendations based on performance
   */
  async getLearningRecommendations(userId?: string): Promise<{
    recommendedCases: string[];
    focusAreas: string[];
    studyMaterials: {
      title: string;
      type: 'video' | 'article' | 'quiz';
      url: string;
      difficulty: string;
    }[];
    adaptivePath: {
      nextLevel: string;
      estimatedTime: number;
      prerequisites: string[];
    };
  }> {
    const response = await httpClient.get<{
      recommendedCases: string[];
      focusAreas: string[];
      studyMaterials: {
        title: string;
        type: 'video' | 'article' | 'quiz';
        url: string;
        difficulty: string;
      }[];
      adaptivePath: {
        nextLevel: string;
        estimatedTime: number;
        prerequisites: string[];
      };
    }>(
      `${API_CONFIG.ENDPOINTS.AI.CASE_ANALYSIS}/recommendations`,
      { params: { userId } }
    );
    return response.data;
  }

  /**
   * Chat with AI models including Gemini
   */
  async chatWithAI(request: AiChatRequest): Promise<AiChatResponse> {
    // Use real Gemini integration if API key is available
    if (this.geminiClient && process.env.GEMINI_API_KEY) {
      return await this.chatWithGemini(request);
    }
    
    // Fallback to simulated response
    return {
      response: `This is a simulated response to your prompt: "${request.prompt}". In a real implementation with a valid GEMINI_API_KEY, this would connect to the Gemini API.`,
      model: request.model,
      usage: {
        promptTokens: request.prompt.length,
        completionTokens: 100,
        totalTokens: request.prompt.length + 100
      }
    };
  }
  
  /**
   * Chat with Gemini models
   */
  private async chatWithGemini(request: AiChatRequest): Promise<AiChatResponse> {
    try {
      // Get or create model instance
      const model = this.geminiClient!.getGenerativeModel({
        model: request.model,
        generationConfig: {
          temperature: request.temperature,
          maxOutputTokens: request.maxTokens,
        },
      });
      
      // Generate content
      const result = await model.generateContent(request.prompt);
      const response = await result.response;
      const text = response.text();
      
      // Get token usage
      const usageMetadata = response.usageMetadata;
      
      return {
        response: text,
        model: request.model,
        usage: usageMetadata ? {
          promptTokens: usageMetadata.promptTokenCount,
          completionTokens: usageMetadata.candidatesTokenCount,
          totalTokens: usageMetadata.totalTokenCount
        } : undefined
      };
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      throw new Error(`Gemini API request failed: ${error.message || error}`);
    }
  }
}

// Singleton instance
export const aiService = new AiService();