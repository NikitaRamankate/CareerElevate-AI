import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Play, Settings, Clock, Users, Target, CheckCircle, Mic, MicOff, Code, Bug, FileText, Volume2, Pause, Square, Loader2, Sparkles, TrendingUp, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import Editor from '@monaco-editor/react';
import { geminiAIService, InterviewQuestion, AIFeedback, InterviewSession } from '../../services/geminiAIService';

interface InterviewConfig {
  interviewType: string;
  experienceLevel: string;
  questionCount: number;
  industry: string;
  duration: number;
  enableSTT: boolean;
  enableCoding: boolean;
}

const TextInterview: React.FC = () => {
  const [config, setConfig] = useState<InterviewConfig>({
    interviewType: 'technical',
    experienceLevel: 'mid',
    questionCount: 10,
    industry: 'software',
    duration: 30,
    enableSTT: true,
    enableCoding: true
  });

  const [isInterviewStarted, setIsInterviewStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [answers, setAnswers] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentCodingAnswer, setCurrentCodingAnswer] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [currentHintIndex, setCurrentHintIndex] = useState(0);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [feedback, setFeedback] = useState<AIFeedback | null>(null);
  const [score, setScore] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [sessionFeedback, setSessionFeedback] = useState<AIFeedback[]>([]);
  const [sessionSummary, setSessionSummary] = useState<string>('');
  const [showSummary, setShowSummary] = useState(false);
  const [error, setError] = useState<string>('');
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const editorRef = useRef<any>(null);

  // STT Configuration
  const { 
    isListening, 
    transcript, 
    startListening, 
    stopListening, 
    resetTranscript, 
    error: speechError 
  } = useSpeechRecognition();

  // Update user answer when transcript changes
  useEffect(() => {
    if (transcript && config.enableSTT) {
      setUserAnswer(prev => prev + ' ' + transcript);
      resetTranscript();
    }
  }, [transcript, config.enableSTT, resetTranscript]);

  const interviewTypes = [
    { value: 'technical', label: 'Technical Interview', description: 'Coding, algorithms, and technical problem-solving' },
    { value: 'behavioral', label: 'Behavioral Interview', description: 'Past experiences, leadership, and soft skills' },
    { value: 'hr', label: 'HR Interview', description: 'Cultural fit, motivation, and general questions' },
    { value: 'system-design', label: 'System Design', description: 'Architecture, scalability, and system thinking' },
    { value: 'coding', label: 'Coding Interview', description: 'Live coding challenges and algorithm problems' },
    { value: 'debugging', label: 'Debugging Session', description: 'Find and fix bugs in provided code' },
    { value: 'code-review', label: 'Code Review', description: 'Review and improve existing code quality' }
  ];

  const experienceLevels = [
    { value: 'entry', label: 'Entry Level (0-2 years)', description: 'Fresh graduates and junior positions' },
    { value: 'mid', label: 'Mid Level (3-5 years)', description: 'Experienced professionals' },
    { value: 'senior', label: 'Senior Level (6+ years)', description: 'Senior and lead positions' }
  ];

  const industries = [
    { value: 'software', label: 'Software Development' },
    { value: 'data', label: 'Data Science & Analytics' },
    { value: 'product', label: 'Product Management' },
    { value: 'design', label: 'UI/UX Design' },
    { value: 'marketing', label: 'Digital Marketing' },
    { value: 'finance', label: 'Finance & Banking' },
    { value: 'healthcare', label: 'Healthcare Technology' },
    { value: 'fintech', label: 'Financial Technology' },
    { value: 'ecommerce', label: 'E-commerce' },
    { value: 'gaming', label: 'Gaming Industry' }
  ];

  // Timer effect
  useEffect(() => {
    if (isInterviewStarted && !isPaused) {
      intervalRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isInterviewStarted, isPaused]);

  const handleStartInterview = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      let generatedQuestions;
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          generatedQuestions = await geminiAIService.generateInterviewQuestions(
            config.interviewType,
            config.experienceLevel,
            config.industry,
            config.questionCount
          );
          break;
        } catch (err) {
          retryCount++;
          if (retryCount >= maxRetries) {
            throw err;
          } else {
            // Wait before retry (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
          }
        }
      }
      
      setQuestions(generatedQuestions!);
      console.log('Questions set for interview:', generatedQuestions!.map(q => q.title));
      setIsInterviewStarted(true);
      setCurrentQuestion(0);
      setAnswers([]);
      setSessionFeedback([]);
      setSessionStartTime(new Date());
      setElapsedTime(0);
      setScore(0);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      if (errorMessage.includes('overloaded')) {
        setError('AI service is temporarily overloaded. Please try again in a few moments.');
      } else if (errorMessage.includes('Rate limit')) {
        setError('Rate limit exceeded. Please wait a moment before trying again.');
      } else if (errorMessage.includes('API key')) {
        setError('API key issue. Please check your configuration.');
      } else {
        setError(`Failed to generate interview questions: ${errorMessage}`);
      }
      console.error('Error starting interview:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextQuestion = async () => {
    if (!userAnswer.trim() && !currentCodingAnswer.trim()) {
      setError('Please provide an answer before proceeding.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const currentQ = questions[currentQuestion];
      const answerToAnalyze = currentQ.type === 'coding' || currentQ.type === 'debugging' 
        ? currentCodingAnswer 
        : userAnswer;

      // Store answer without showing feedback immediately
      setAnswers([...answers, answerToAnalyze]);
      
      setUserAnswer('');
      setCurrentCodingAnswer('');
      setShowHints(false);
      setCurrentHintIndex(0);
      
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        // Analyze all answers at the end
        await handleCompleteInterview();
      }
    } catch (err) {
      setError('Failed to process answer. Please try again.');
      console.error('Error processing answer:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteInterview = async () => {
    setIsLoading(true);
    
    // Stop the timer
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    try {
      // Analyze all answers at once with retry logic
      const allFeedback: AIFeedback[] = [];
      let totalScore = 0;
      
      for (let i = 0; i < questions.length; i++) {
        const question = questions[i];
        const answer = answers[i] || '';
        
        let feedback: AIFeedback;
        let retryCount = 0;
        const maxRetries = 3;
        
        while (retryCount < maxRetries) {
          try {
            feedback = await geminiAIService.analyzeAnswer(
              question,
              answer,
              i,
              questions.length
            );
            break;
          } catch (err) {
            retryCount++;
            if (retryCount >= maxRetries) {
              // Use fallback feedback if all retries fail
              feedback = {
                score: 0,
                feedback: 'Unable to analyze this answer due to service issues.',
                strengths: [],
                improvements: ['Please try again later'],
                suggestions: ['Ensure your answer is clear and detailed'],
                technicalAccuracy: 0,
                communicationClarity: 0,
                problemSolvingApproach: 0
              };
            } else {
              // Wait before retry (exponential backoff)
              await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
            }
          }
        }
        
        allFeedback.push(feedback!);
        totalScore += feedback!.score;
      }
      
      setSessionFeedback(allFeedback);
      setScore(totalScore);
      
      const session: InterviewSession = {
        id: `session_${Date.now()}`,
        type: config.interviewType,
        experienceLevel: config.experienceLevel,
        industry: config.industry,
        questions,
        answers,
        feedback: allFeedback,
        startTime: sessionStartTime!,
        endTime: new Date(),
        totalScore: totalScore
      };

      // Try to generate summary with retry logic
      let summary = 'Unable to generate session summary due to service issues.';
      try {
        summary = await geminiAIService.generateSessionSummary(session);
      } catch (err) {
        console.error('Error generating summary:', err);
        summary = `Interview completed with ${questions.length} questions. Total score: ${Math.round(totalScore / questions.length)}/100. Please try again later for detailed analysis.`;
      }
      
      setSessionSummary(summary);
      setShowSummary(true);
    } catch (err) {
      setError('Failed to complete interview analysis. Some features may be limited.');
      console.error('Error completing interview:', err);
      
      // Show summary even if there are errors
      setSessionSummary(`Interview completed with ${questions.length} questions. Please try again later for detailed analysis.`);
      setShowSummary(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleRecording = () => {
    if (isListening) {
      stopListening();
      setIsRecording(false);
    } else {
      startListening();
      setIsRecording(true);
    }
  };

  const handleTogglePause = () => {
    setIsPaused(!isPaused);
  };

  const handleShowHint = () => {
    const currentQ = questions[currentQuestion];
    if (currentQ?.hints && currentHintIndex < currentQ.hints.length) {
      setCurrentHintIndex(currentHintIndex + 1);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentQuestion = () => {
    return questions[currentQuestion];
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'bg-green-100 text-green-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'hard': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (showSummary) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <Link to="/ai-interview-prep" className="flex items-center text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Interview Prep
            </Link>
            <div className="text-sm text-gray-500">
              Interview Completed
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Interview Complete!</h2>
              <p className="text-gray-600">Your AI-powered interview session has finished</p>
            </div>

            {/* Interview Statistics */}
            <div className="mb-8">
              <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">Interview Performance Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-blue-50 rounded-xl p-6 text-center">
                    <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-600">{Math.round(score / questions.length)}</div>
                    <div className="text-sm text-blue-600">Average Score</div>
                  </div>
                  <div className="bg-green-50 rounded-xl p-6 text-center">
                    <Clock className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-600">{formatTime(elapsedTime)}</div>
                    <div className="text-sm text-green-600">Total Time</div>
                  </div>
                  <div className="bg-purple-50 rounded-xl p-6 text-center">
                    <Target className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-purple-600">{questions.length}</div>
                    <div className="text-sm text-purple-600">Questions Answered</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Question-wise Feedback Section */}
            <div className="mb-8">
              <div className="bg-white border-2 border-blue-200 rounded-xl p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <Target className="h-6 w-6 mr-3 text-blue-500" />
                  Question-by-Question Analysis
                </h3>
                <div className="space-y-6">
                  {sessionFeedback.map((feedback, index) => (
                    <div key={index} className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-900">
                          Question {index + 1}: {questions[index]?.title}
                        </h4>
                        <div className="text-right">
                          <div className={`text-2xl font-bold ${
                            feedback.score >= 80 ? 'text-green-600' :
                            feedback.score >= 60 ? 'text-blue-600' :
                            feedback.score >= 40 ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>
                            {feedback.score}/100
                          </div>
                          <div className="text-sm text-gray-500">Overall Score</div>
                          {feedback.score < 40 && (
                            <div className="text-xs text-red-500 mt-1">Needs Improvement</div>
                          )}
                        </div>
                      </div>
                      
                      {/* Detailed Scores */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="text-center bg-white rounded-lg p-3">
                          <div className="text-xl font-bold text-green-600">{feedback.technicalAccuracy}/10</div>
                          <div className="text-sm text-gray-600">Technical Accuracy</div>
                        </div>
                        <div className="text-center bg-white rounded-lg p-3">
                          <div className="text-xl font-bold text-blue-600">{feedback.communicationClarity}/10</div>
                          <div className="text-sm text-gray-600">Communication</div>
                        </div>
                        <div className="text-center bg-white rounded-lg p-3">
                          <div className="text-xl font-bold text-purple-600">{feedback.problemSolvingApproach}/10</div>
                          <div className="text-sm text-gray-600">Problem Solving</div>
                        </div>
                      </div>
                      
                      {/* Feedback Text */}
                      <div className="bg-white rounded-lg p-4 mb-4">
                        <h5 className="font-semibold text-gray-900 mb-2">AI Analysis:</h5>
                        <p className="text-gray-700 text-sm leading-relaxed">{feedback.feedback}</p>
                        {answers[index] && answers[index].length < 20 && (
                          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                            ⚠️ Answer was too brief (less than 20 characters)
                          </div>
                        )}
                      </div>
                      
                      {/* Strengths and Improvements */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {feedback.strengths.length > 0 && (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                            <h5 className="font-semibold text-green-800 mb-2 flex items-center text-sm">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Strengths
                            </h5>
                            <ul className="text-xs text-green-700 space-y-1">
                              {feedback.strengths.slice(0, 2).map((strength, idx) => (
                                <li key={idx}>• {strength}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {feedback.improvements.length > 0 && (
                          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                            <h5 className="font-semibold text-orange-800 mb-2 flex items-center text-sm">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              Improvements
                            </h5>
                            <ul className="text-xs text-orange-700 space-y-1">
                              {feedback.improvements.slice(0, 2).map((improvement, idx) => (
                                <li key={idx}>• {improvement}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Overall Interview Summary Section */}
            <div className="mb-8">
              <div className="bg-white border-2 border-green-200 rounded-xl p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <Sparkles className="h-6 w-6 mr-3 text-green-500" />
                  Overall Interview Summary
                </h3>
                <div className="bg-gray-50 rounded-xl p-6">
                  <div className="prose max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {sessionSummary}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-center space-x-4">
              <button
                onClick={() => {
                  setShowSummary(false);
                  setIsInterviewStarted(false);
                  setQuestions([]);
                  setSessionFeedback([]);
                  setScore(0);
                  setElapsedTime(0);
                }}
                className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all"
              >
                Start New Interview
              </button>
              <button
                onClick={() => window.print()}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Print Summary
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isInterviewStarted) {
    const currentQ = getCurrentQuestion();
    
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <Link to="/ai-interview-prep" className="flex items-center text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Interview Prep
            </Link>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500">
                Question {currentQuestion + 1} of {questions.length}
              </div>
              <div className="text-sm text-gray-500">
                {formatTime(elapsedTime)}
              </div>
              <div className="text-sm text-gray-500">
                Score: {Math.round(score / Math.max(currentQuestion, 1))}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span>{Math.round(((currentQuestion + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <span className="text-red-700">{error}</span>
            </div>
          )}

          {/* Question Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <div className="flex items-center mb-6">
              <div className="bg-blue-500 p-3 rounded-xl mr-4">
                {currentQ?.type === 'coding' ? <Code className="h-6 w-6 text-white" /> :
                 currentQ?.type === 'debugging' ? <Bug className="h-6 w-6 text-white" /> :
                 <Target className="h-6 w-6 text-white" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h2 className="text-xl font-bold text-gray-900">Interview Question</h2>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${getDifficultyColor(currentQ?.difficulty || 'medium')}`}>
                    {currentQ?.difficulty || 'Medium'}
                  </span>
                </div>
                <p className="text-gray-600 capitalize">
                  {interviewTypes.find(t => t.value === config.interviewType)?.label}
                </p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{currentQ?.title}</h3>
              <div className="text-gray-700 text-lg leading-relaxed mb-4">
                <pre className="whitespace-pre-wrap font-sans">{currentQ?.description}</pre>
              </div>
              
              {/* Coding Question Starter Code */}
              {currentQ?.type === 'coding' && currentQ?.starterCode && (
                <div className="mt-4">
                  <h4 className="text-md font-semibold text-gray-900 mb-2">Starter Code:</h4>
                  <div className="bg-gray-900 rounded-lg p-4">
                    <Editor
                      height="200px"
                      defaultLanguage="javascript"
                      value={currentQ.starterCode}
                      onChange={(value) => setCurrentCodingAnswer(value || '')}
                      theme="vs-dark"
                      options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        lineNumbers: 'on',
                        roundedSelection: false,
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Debugging Question Buggy Code */}
              {currentQ?.type === 'debugging' && currentQ?.buggyCode && (
                <div className="mt-4">
                  <h4 className="text-md font-semibold text-gray-900 mb-2">Buggy Code:</h4>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <pre className="text-sm text-gray-800 whitespace-pre-wrap">{currentQ.buggyCode}</pre>
                  </div>
                  <div className="mt-3">
                    <h4 className="text-md font-semibold text-gray-900 mb-2">Expected Behavior:</h4>
                    <p className="text-gray-700">{currentQ.expectedBehavior}</p>
                  </div>
                </div>
              )}

              {/* Test Cases */}
              {currentQ?.testCases && currentQ.testCases.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-md font-semibold text-gray-900 mb-2">Test Cases:</h4>
                  <div className="space-y-2">
                    {currentQ.testCases.map((testCase, index) => (
                      <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="text-sm font-medium text-blue-900">{testCase.description}</div>
                        <div className="text-sm text-blue-700">Input: {testCase.input}</div>
                        <div className="text-sm text-blue-700">Expected: {testCase.expectedOutput}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Answer Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Your Answer:
              </label>
              
              {/* STT Controls */}
              {config.enableSTT && (
                <div className="mb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <button
                      onClick={handleToggleRecording}
                      disabled={isLoading}
                      className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
                        isListening 
                          ? 'bg-red-500 text-white hover:bg-red-600' 
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {isListening ? <MicOff className="h-4 w-4 mr-2" /> : <Mic className="h-4 w-4 mr-2" />}
                      {isListening ? 'Stop Recording' : 'Start Recording'}
                    </button>
                    {isListening && (
                      <div className="flex items-center text-red-500">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-2"></div>
                        <span className="text-sm">Listening...</span>
                      </div>
                    )}
                  </div>
                  {speechError && (
                    <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">
                      <AlertCircle className="h-4 w-4 inline mr-1" />
                      {speechError}
                    </div>
                  )}
                </div>
              )}

              {/* Text Answer */}
              {(currentQ?.type !== 'coding' && currentQ?.type !== 'debugging') && (
                <textarea
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  className="w-full h-32 p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                />
              )}

              {/* Coding Answer Editor */}
              {(currentQ?.type === 'coding' || currentQ?.type === 'debugging') && (
                <div className="border border-gray-300 rounded-xl overflow-hidden">
                  <Editor
                    height="300px"
                    defaultLanguage="javascript"
                    value={currentCodingAnswer}
                    onChange={(value) => setCurrentCodingAnswer(value || '')}
                    theme="vs-light"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineNumbers: 'on',
                      roundedSelection: false,
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                    }}
                  />
                </div>
              )}
            </div>

            {/* Hints Section */}
            {currentQ?.hints && currentQ.hints.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-md font-semibold text-gray-900">Hints:</h4>
                  <button
                    onClick={handleShowHint}
                    disabled={currentHintIndex >= currentQ.hints.length}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Show Hint ({currentHintIndex}/{currentQ.hints.length})
                  </button>
                </div>
                {currentHintIndex > 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    {currentQ.hints.slice(0, currentHintIndex).map((hint, index) => (
                      <div key={index} className="text-sm text-blue-700 mb-2">
                        <span className="font-medium">{index + 1}.</span> {hint}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Action Buttons */}
          <div className="flex justify-between">
            <div className="flex space-x-3">
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors flex items-center"
              >
                {isPaused ? <Play className="h-4 w-4 mr-2" /> : <Pause className="h-4 w-4 mr-2" />}
                {isPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                onClick={() => setIsInterviewStarted(false)}
                className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
              >
                End Interview
              </button>
            </div>
            <button
              onClick={handleNextQuestion}
              disabled={isLoading || (!userAnswer.trim() && !currentCodingAnswer.trim())}
              className="px-8 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              {currentQuestion < questions.length - 1 ? 'Next Question' : 'Complete Interview'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link to="/ai-interview-prep" className="flex items-center text-gray-600 hover:text-gray-900 mr-6">
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Interview Prep
          </Link>
          <div className="flex items-center">
            <div className="w-16 h-16 rounded-xl mr-3 flex items-center justify-center bg-white/80 backdrop-blur-sm shadow-lg">
              <img src="/main-logo.png" alt="Career Elevator" className="w-12 h-12 object-contain" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">AI-Powered Text Interview</h1>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Configuration Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Configure Your AI Interview</h2>

              {/* Interview Type */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-4">Interview Type</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {interviewTypes.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setConfig({ ...config, interviewType: type.value })}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        config.interviewType === type.value
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="font-semibold text-gray-900">{type.label}</div>
                      <div className="text-sm text-gray-600 mt-1">{type.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Experience Level */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-4">Experience Level</label>
                <div className="space-y-3">
                  {experienceLevels.map((level) => (
                    <button
                      key={level.value}
                      onClick={() => setConfig({ ...config, experienceLevel: level.value })}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                        config.experienceLevel === level.value
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="font-semibold text-gray-900">{level.label}</div>
                      <div className="text-sm text-gray-600 mt-1">{level.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Industry */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-4">Industry Focus</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {industries.map((industry) => (
                    <button
                      key={industry.value}
                      onClick={() => setConfig({ ...config, industry: industry.value })}
                      className={`p-3 rounded-lg border-2 text-center transition-all ${
                        config.industry === industry.value
                          ? 'border-purple-500 bg-purple-50 text-purple-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      {industry.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Count */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Number of Questions: {config.questionCount}
                </label>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={config.questionCount}
                  onChange={(e) => setConfig({ ...config, questionCount: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-sm text-gray-500 mt-2">
                  <span>5 questions</span>
                  <span>50 questions</span>
                </div>
              </div>

              {/* Duration */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Estimated Duration: {config.duration} minutes
                </label>
                <input
                  type="range"
                  min="15"
                  max="120"
                  step="15"
                  value={config.duration}
                  onChange={(e) => setConfig({ ...config, duration: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-sm text-gray-500 mt-2">
                  <span>15 min</span>
                  <span>120 min</span>
                </div>
              </div>

              {/* Features */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-4">Features</label>
                <div className="space-y-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={config.enableSTT}
                      onChange={(e) => setConfig({ ...config, enableSTT: e.target.checked })}
                      className="mr-3"
                    />
                    <div>
                      <div className="font-medium text-gray-900">Speech-to-Text</div>
                      <div className="text-sm text-gray-600">Enable voice input for answers</div>
                    </div>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={config.enableCoding}
                      onChange={(e) => setConfig({ ...config, enableCoding: e.target.checked })}
                      className="mr-3"
                    />
                    <div>
                      <div className="font-medium text-gray-900">Coding Questions</div>
                      <div className="text-sm text-gray-600">Include coding and debugging challenges</div>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Summary Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Interview Summary</h3>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center">
                  <Target className="h-5 w-5 text-purple-500 mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Type</div>
                    <div className="font-semibold text-gray-900">
                      {interviewTypes.find(t => t.value === config.interviewType)?.label}
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <Users className="h-5 w-5 text-purple-500 mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Level</div>
                    <div className="font-semibold text-gray-900">
                      {experienceLevels.find(l => l.value === config.experienceLevel)?.label}
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-purple-500 mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Questions</div>
                    <div className="font-semibold text-gray-900">{config.questionCount} questions</div>
                  </div>
                </div>

                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-purple-500 mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Duration</div>
                    <div className="font-semibold text-gray-900">{config.duration} minutes</div>
                  </div>
                </div>

                <div className="flex items-center">
                  <Sparkles className="h-5 w-5 text-purple-500 mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">AI Features</div>
                    <div className="font-semibold text-gray-900">
                      {config.enableSTT ? 'STT + ' : ''}
                      {config.enableCoding ? 'Coding + ' : ''}
                      AI Feedback
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleStartInterview}
                disabled={isLoading}
                className="w-full bg-ink text-white py-4 rounded-full font-semibold hover:bg-ink-soft transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                ) : (
                  <Play className="h-5 w-5 mr-2" />
                )}
                {isLoading ? 'Generating Questions...' : 'Start AI Interview'}
              </button>

              <div className="mt-4 p-3 bg-neutral-100 border border-line rounded-xl">
                <div className="text-sm text-graphite">
                  <strong className="text-ink">Secure Unified AI:</strong> Questions and evaluations run through our FastAPI backend fallback chain (Groq, OpenRouter &amp; Gemini) with zero exposed browser keys.
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="text-sm text-green-700">
                  <strong>Dynamic Questions:</strong> Each interview generates unique, personalized questions based on your selected criteria. No two interviews are the same!
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TextInterview;
