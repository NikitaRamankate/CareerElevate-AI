/**
 * Unified AI Interview Service
 * Routes ALL AI generation, evaluation, summary, follow-up, and coaching
 * through the FastAPI backend (/api/interview/*) so NO API keys are exposed
 * in the browser and requests benefit from the multi-provider fallback chain.
 */
import API, { apiError } from "../api";

export interface InterviewQuestion {
  id: string;
  title: string;
  description: string;
  type: "technical" | "behavioral" | "coding" | "debugging" | "system-design" | "code-review" | string;
  difficulty: "easy" | "medium" | "hard";
  industry?: string;
  experienceLevel?: string;
  starterCode?: string;
  testCases?: Array<{
    input: string;
    expectedOutput: string;
    description: string;
  }>;
  hints?: string[];
  buggyCode?: string;
  expectedBehavior?: string;
}

export interface AIFeedback {
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  suggestions: string[];
  technicalAccuracy: number;
  communicationClarity: number;
  problemSolvingApproach: number;
}

export interface InterviewSession {
  id: string;
  type: string;
  experienceLevel: string;
  industry: string;
  questions: InterviewQuestion[];
  answers: string[];
  feedback: AIFeedback[];
  startTime: Date;
  endTime?: Date;
  totalScore: number;
}

class UnifiedAIService {
  async generateInterviewQuestions(
    interviewType: string,
    experienceLevel: string,
    industry: string,
    questionCount: number
  ): Promise<InterviewQuestion[]> {
    try {
      const { data } = await API.post("/interview/generate-questions", {
        interview_type: interviewType,
        experience_level: experienceLevel,
        industry,
        question_count: questionCount,
      });
      return data.questions || [];
    } catch (error) {
      throw new Error(apiError(error, "Failed to generate interview questions."));
    }
  }

  async analyzeAnswer(
    question: InterviewQuestion,
    answer: string,
    questionIndex: number,
    totalQuestions: number
  ): Promise<AIFeedback> {
    try {
      const { data } = await API.post<AIFeedback>("/interview/analyze-answer", {
        question,
        answer,
        question_index: questionIndex,
        total_questions: totalQuestions,
      });
      return data;
    } catch (error) {
      return {
        score: 0,
        feedback: apiError(error, "Unable to analyze answer at this time."),
        strengths: [],
        improvements: ["Please try again"],
        suggestions: ["Ensure your answer is clear and detailed"],
        technicalAccuracy: 0,
        communicationClarity: 0,
        problemSolvingApproach: 0,
      };
    }
  }

  async generateSessionSummary(session: InterviewSession): Promise<string> {
    try {
      const { data } = await API.post("/interview/summary", { session });
      return data.summary || "Session completed.";
    } catch (error) {
      return apiError(error, "Unable to generate session summary at this time.");
    }
  }

  async generateFollowUpQuestion(
    currentQuestion: InterviewQuestion,
    answer: string,
    feedback: AIFeedback
  ): Promise<InterviewQuestion | null> {
    try {
      const { data } = await API.post("/interview/follow-up", {
        current_question: currentQuestion,
        answer,
        feedback,
      });
      return data.question || null;
    } catch {
      return null;
    }
  }

  async validateCodeExecution(
    code: string,
    language: string,
    testCases: Array<{ input: string; expectedOutput: string }>
  ): Promise<{ passed: number; total: number; results: any[] }> {
    try {
      const { data } = await API.post("/code/validate", {
        code,
        language,
        testCases,
      });
      return data;
    } catch {
      return { passed: 0, total: testCases.length, results: [] };
    }
  }

  async askCoach(
    message: string,
    history: Array<{ role: string; content: string }> = [],
    context?: string
  ): Promise<string> {
    try {
      const { data } = await API.post("/interview/coach", {
        message,
        history,
        context,
      });
      return data.reply;
    } catch (error) {
      throw new Error(apiError(error, "AI Coach is temporarily unavailable."));
    }
  }
}

export const geminiAIService = new UnifiedAIService();
export const aiInterviewService = geminiAIService;
