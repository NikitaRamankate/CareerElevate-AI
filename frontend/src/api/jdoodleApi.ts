import API, { apiError } from "../api";

export interface JDoodleResponse {
  output?: string;
  statusCode?: number;
  memory?: string;
  cpuTime?: string;
  compilationStatus?: string;
  error?: string;
}

export interface AIValidationResult {
  passed: number;
  total: number;
  results: Array<{
    testCase: number;
    passed: boolean;
    actualOutput: string;
    reason: string;
  }>;
}

export const executeCodeWithJDoodle = async (
  script: string,
  stdin: string,
  language: string
): Promise<JDoodleResponse> => {
  try {
    const { data } = await API.post<JDoodleResponse>("/code/execute", {
      script,
      stdin: stdin || "",
      language,
      versionIndex: "0",
    });
    return data;
  } catch (error) {
    return {
      error: apiError(error, "Failed to execute code"),
      compilationStatus: "failure",
    };
  }
};

export const validateCodeWithAI = async (
  code: string,
  language: string,
  testCases: Array<{ input: string; expectedOutput: string }>
): Promise<AIValidationResult> => {
  const { data } = await API.post<AIValidationResult>("/code/validate", {
    code,
    language,
    testCases,
  });
  return data;
};

export const saveCodingSubmission = async (payload: {
  problem_id: number;
  title: string;
  language: string;
  code: string;
  passed: number;
  total: number;
  status: "solved" | "attempted";
}) => {
  const { data } = await API.post("/code/submissions", payload);
  return data;
};
