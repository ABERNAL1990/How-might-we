
export interface UserPersona {
  name: string;
  age: string;
  occupation: string;
  gender: string;
  tastes: string;
  fears: string;
  frustrations: string;
  desires: string;
}

export interface GeminiAnalysisResult {
  insight: string;
  hmw_user: string;
  hmw_goal: string;
  hmw_context: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
