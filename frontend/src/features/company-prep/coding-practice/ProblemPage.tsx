import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "../../../shared/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../shared/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../shared/components/ui/card";
import { Badge } from "../../../shared/components/ui/badge";
import { Loader2, Play, CheckCircle2, XCircle, ArrowLeft, Sparkles } from "lucide-react";
import { problems } from "./lib/problems";
import { codeTemplates, languageMap, getTemplateForProblem } from "./lib/templates";
import { executeCodeWithJDoodle, validateCodeWithAI, saveCodingSubmission } from "../../../api/jdoodleApi";
import { useAuth } from "../../../contexts/AuthContext";

const Editor = React.lazy(() => import("@monaco-editor/react"));

type Language = "cpp" | "java" | "python3";
type SubmissionStatus = "idle" | "running" | "success" | "failed";

export default function ProblemPage() {
  const { id } = useParams<{ id: string }>();
  const problemId = parseInt(id || "1", 10);
  const { isLoggedIn } = useAuth();

  const [language, setLanguage] = useState<Language>("cpp");
  const [code, setCode] = useState(codeTemplates.cpp);
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidatingAI, setIsValidatingAI] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>("idle");
  const [isClient, setIsClient] = useState(false);

  const problem = problems.find((p) => p.id === problemId);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    setCode(getTemplateForProblem(problemId, language));
  }, [language, problemId]);

  if (!problem) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-ink mb-4">Problem Not Found</h1>
          <Link to="/company-prep/coding-practice">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Problems
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const executeCode = async (stdin: string) => {
    try {
      return await executeCodeWithJDoodle(code, stdin, languageMap[language]);
    } catch {
      return {
        error: "Failed to execute code",
        compilationStatus: "failure",
      };
    }
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput("Running code...\n");
    setSubmissionStatus("idle");

    const result = await executeCode(problem.inputs[0]);

    if (result.error) {
      setOutput(`Error: ${result.error}`);
    } else if (result.compilationStatus === "failure" || result.compilationStatus === "error") {
      setOutput(`Compilation Error:\n${result.output || result.error || "Unknown error"}`);
    } else {
      setOutput(`Output:\n${result.output || "(no output)"}`);
    }

    setIsRunning(false);
  };

  const persistSubmission = async (passed: number, total: number, allPassed: boolean) => {
    if (!isLoggedIn) return;
    try {
      await saveCodingSubmission({
        problem_id: problem.id,
        title: problem.title,
        language,
        code,
        passed,
        total,
        status: allPassed ? "solved" : "attempted",
      });
    } catch {
      // Non-blocking sync
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmissionStatus("running");
    setOutput("Running test cases...\n");

    const results: string[] = [];
    let passedCount = 0;

    for (let i = 0; i < problem.inputs.length; i++) {
      const result = await executeCode(problem.inputs[i]);

      if (result.error) {
        results.push(`Test Case ${i + 1}: Error - ${result.error}`);
      } else if (result.statusCode && result.statusCode !== 200) {
        results.push(`Test Case ${i + 1}: Runtime Error (Status: ${result.statusCode})`);
      } else if (result.compilationStatus === "failure" || result.compilationStatus === "error") {
        results.push(`Test Case ${i + 1}: Compilation Error`);
      } else {
        const actualOutput = (result.output || "").trim();
        const expectedOutput = problem.outputs[i].trim();

        if (actualOutput === expectedOutput) {
          results.push(`Test Case ${i + 1}: Passed ✓`);
          passedCount += 1;
        } else {
          results.push(`Test Case ${i + 1}: Failed ✗\nExpected: ${expectedOutput}\nGot: ${actualOutput}`);
        }
      }
    }

    const allPassed = passedCount === problem.inputs.length;
    setSubmissionStatus(allPassed ? "success" : "failed");
    setOutput(
      allPassed
        ? `All test cases passed (${passedCount}/${problem.inputs.length})!${isLoggedIn ? " Saved to your progress." : ""}\n\n${results.join("\n")}`
        : `Some test cases failed (${passedCount}/${problem.inputs.length}):\n\n${results.join("\n")}`
    );
    await persistSubmission(passedCount, problem.inputs.length, allPassed);
    setIsSubmitting(false);
  };

  const handleAIValidate = async () => {
    setIsValidatingAI(true);
    setSubmissionStatus("running");
    setOutput("Analyzing code and tracing test cases with AI...\n");
    try {
      const testCases = problem.inputs.map((inp, idx) => ({
        input: inp,
        expectedOutput: problem.outputs[idx],
      }));
      const res = await validateCodeWithAI(code, language, testCases);
      const allPassed = res.passed === res.total && res.total > 0;
      const lines = (res.results || []).map(
        (r) =>
          `Test Case ${r.testCase}: ${r.passed ? "Passed ✓" : "Failed ✗"}\n  Output: ${r.actualOutput}\n  Reason: ${r.reason}`
      );
      setSubmissionStatus(allPassed ? "success" : "failed");
      setOutput(`AI Validation: ${res.passed}/${res.total} passed\n\n${lines.join("\n\n")}`);
      await persistSubmission(res.passed, res.total, allPassed);
    } catch {
      setSubmissionStatus("failed");
      setOutput("AI validation failed. Make sure the backend is running with at least one AI provider key configured.");
    } finally {
      setIsValidatingAI(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-600 text-white";
      case "Medium":
        return "bg-amber-500 text-white";
      case "Hard":
        return "bg-red-600 text-white";
      default:
        return "bg-neutral-500 text-white";
    }
  };

  if (!isClient) {
    return (
      <div className="flex h-screen bg-paper items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-graphite">Loading problem...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-paper max-lg:flex-col max-lg:h-auto">
      {/* Problem Description Sidebar */}
      <div className="w-1/2 border-r border-line overflow-auto max-lg:w-full max-lg:border-r-0 max-lg:border-b">
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <Link to="/company-prep/coding-practice">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-ink">
              {problem.id}. {problem.title}
            </h1>
            <Badge className={getDifficultyColor(problem.difficulty)}>{problem.difficulty}</Badge>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Problem Description</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="whitespace-pre-wrap font-sans text-graphite leading-relaxed">
                {problem.description}
              </pre>
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Test Cases</CardTitle>
              <CardDescription>{problem.inputs.length} test cases to verify your solution</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {problem.inputs.map((input, index) => (
                  <div key={index} className="rounded-xl border border-line p-4">
                    <h4 className="font-semibold text-ink mb-2">Test Case {index + 1}</h4>
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm font-medium text-graphite">Input:</span>
                        <pre className="mt-1 text-sm bg-neutral-100 p-2 rounded-lg overflow-x-auto">{input}</pre>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-graphite">Expected Output:</span>
                        <pre className="mt-1 text-sm bg-neutral-100 p-2 rounded-lg overflow-x-auto">
                          {problem.outputs[index]}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Code Editor Side */}
      <div className="w-1/2 flex flex-col max-lg:w-full max-lg:min-h-[600px]">
        <div className="border-b border-line bg-white p-4 flex flex-wrap items-center justify-between gap-2">
          <Select value={language} onValueChange={(value) => setLanguage(value as Language)}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cpp">C++</SelectItem>
              <SelectItem value="java">Java</SelectItem>
              <SelectItem value="python3">Python 3</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={handleAIValidate}
              disabled={isRunning || isSubmitting || isValidatingAI}
            >
              {isValidatingAI ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  AI Validate
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleRunCode}
              disabled={isRunning || isSubmitting || isValidatingAI}
            >
              {isRunning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Run Code
                </>
              )}
            </Button>
            <Button onClick={handleSubmit} disabled={isRunning || isSubmitting || isValidatingAI}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Submit
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden min-h-[320px]">
          <React.Suspense fallback={<div className="flex items-center justify-center h-full">Loading editor...</div>}>
            <Editor
              height="100%"
              language={language === "cpp" ? "cpp" : language === "java" ? "java" : "python"}
              value={code}
              onChange={(value) => setCode(value || "")}
              theme="vs-dark"
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </React.Suspense>
        </div>

        <div className="h-60 border-t border-line bg-[#0f0f0f] text-neutral-100 overflow-auto">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-semibold text-neutral-300">Console Output</h3>
              {submissionStatus === "success" && (
                <div className="flex items-center gap-1 text-green-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-xs">Accepted</span>
                </div>
              )}
              {submissionStatus === "failed" && (
                <div className="flex items-center gap-1 text-red-400">
                  <XCircle className="h-4 w-4" />
                  <span className="text-xs">Needs Review</span>
                </div>
              )}
            </div>
            <pre className="text-sm font-mono whitespace-pre-wrap">
              {output || 'Click "Run Code" (JDoodle) or "AI Validate" to test your solution...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
