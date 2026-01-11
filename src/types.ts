export interface GameNumber {
  id: string;
  value: number;
  isUsed: boolean;
}

export type Operator = '+' | '-' | '*' | '/' | '(' | ')';

export type ExpressionToken =
  | { type: 'number'; value: number; id: string }
  | { type: 'operator'; value: Operator };

export interface HintResponse {
  possible: boolean;
  solution?: string;
  message: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';
