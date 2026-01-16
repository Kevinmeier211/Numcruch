import React, { useState, useEffect, useCallback } from 'react';
import { GameNumber, Operator, Difficulty } from './types';
import { Button } from './components/Button';
import {
  ArrowPathIcon,
  LightBulbIcon
} from '@heroicons/react/24/solid';

const DIFFICULTY_SETTINGS = {
  easy: { maxNum: 10, maxTarget: 20 },
  medium: { maxNum: 20, maxTarget: 40 },
  hard: { maxNum: 40, maxTarget: 100 },
};

export default function App() {
  const [target, setTarget] = useState<number>(0);
  const [numbers, setNumbers] = useState<GameNumber[]>([]);
  const [gameState, setGameState] = useState<'playing' | 'won'>('playing');
  const [message, setMessage] = useState<string>('');
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [solution, setSolution] = useState<string>('');
  const [hasSolution, setHasSolution] = useState<boolean>(true);

  // Difficulty State
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');

  // Interaction State
  const [selectedNumberId, setSelectedNumberId] = useState<string | null>(null);
  const [selectedOperator, setSelectedOperator] = useState<Operator | null>(null);

  // Comprehensive solver that finds solutions using all 4 numbers
  const findSolution = (nums: number[], target: number): { solution: string; exists: boolean } => {
    const ops = ['+', '-', '*', '/'];

    // Try all permutations of numbers
    const permutations = (arr: number[]): number[][] => {
      if (arr.length <= 1) return [arr];
      const result: number[][] = [];
      for (let i = 0; i < arr.length; i++) {
        const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
        const perms = permutations(rest);
        perms.forEach(perm => result.push([arr[i], ...perm]));
      }
      return result;
    };

    // Evaluate expression with all 4 numbers
    const evaluate = (a: number, b: number, c: number, d: number, op1: string, op2: string, op3: string): number => {
      let result = a;

      // Apply operations left to right
      if (op1 === '+') result = result + b;
      else if (op1 === '-') result = result - b;
      else if (op1 === '*') result = result * b;
      else if (op1 === '/') {
        if (b === 0) return NaN;
        result = result / b;
      }

      if (op2 === '+') result = result + c;
      else if (op2 === '-') result = result - c;
      else if (op2 === '*') result = result * c;
      else if (op2 === '/') {
        if (c === 0) return NaN;
        result = result / c;
      }

      if (op3 === '+') result = result + d;
      else if (op3 === '-') result = result - d;
      else if (op3 === '*') result = result * d;
      else if (op3 === '/') {
        if (d === 0) return NaN;
        result = result / d;
      }

      return result;
    };

    const formatOp = (op: string) => {
      if (op === '*') return '×';
      if (op === '/') return '÷';
      return op;
    };

    // Try all permutations and operator combinations
    const perms = permutations(nums);

    for (const perm of perms) {
      for (const op1 of ops) {
        for (const op2 of ops) {
          for (const op3 of ops) {
            const result = evaluate(perm[0], perm[1], perm[2], perm[3], op1, op2, op3);

            if (!isNaN(result) && Math.abs(result - target) < 0.0001) {
              return {
                solution: `${perm[0]} ${formatOp(op1)} ${perm[1]} ${formatOp(op2)} ${perm[2]} ${formatOp(op3)} ${perm[3]} = ${target}`,
                exists: true
              };
            }
          }
        }
      }
    }

    return { solution: '', exists: false };
  };

  const generateGame = useCallback(() => {
    const settings = DIFFICULTY_SETTINGS[difficulty];

    // Generate numbers based on difficulty
    const newNumbers: GameNumber[] = Array.from({ length: 4 }).map((_, i) => ({
      id: `num-${i}-${Date.now()}`,
      value: Math.floor(Math.random() * (settings.maxNum - 1)) + 1,
      isUsed: false
    }));

    // Generate target based on difficulty (ensure it's reachable/reasonable)
    const newTarget = Math.floor(Math.random() * (settings.maxTarget - 5)) + 5;

    setTarget(newTarget);
    setNumbers(newNumbers);
    setSelectedNumberId(null);
    setSelectedOperator(null);
    setGameState('playing');
    setMessage('');
    setShowSolution(false);

    // Calculate a solution
    const numValues = newNumbers.map(n => n.value);
    const result = findSolution(numValues, newTarget);
    setSolution(result.solution);
    setHasSolution(result.exists);
  }, [difficulty]);

  // Restart game when difficulty changes (or on mount)
  useEffect(() => {
    generateGame();
  }, [generateGame]);

  // Win Condition Check - must use all 4 numbers
  useEffect(() => {
    const availableNumbers = numbers.filter(n => !n.isUsed);
    if (availableNumbers.length === 1) {
      if (Math.abs(availableNumbers[0].value - target) < 0.001) {
        setGameState('won');
        setMessage("Correct! Well done.");
      } else {
        setMessage(`Result is ${availableNumbers[0].value}, but target is ${target}. Try again.`);
      }
    }
  }, [numbers, target]);

  const handleNumberClick = (id: string) => {
    if (gameState !== 'playing') return;

    // Deselect if clicking same number
    if (selectedNumberId === id) {
      setSelectedNumberId(null);
      setSelectedOperator(null);
      return;
    }

    // Select first number
    if (!selectedNumberId) {
      setSelectedNumberId(id);
      return;
    }

    // Change first number selection if no operator yet
    if (selectedNumberId && !selectedOperator) {
      setSelectedNumberId(id);
      return;
    }

    // Perform Calculation
    if (selectedNumberId && selectedOperator) {
      const num1 = numbers.find(n => n.id === selectedNumberId);
      const num2 = numbers.find(n => n.id === id);
      if (!num1 || !num2) return;

      let result = 0;
      switch (selectedOperator) {
        case '+':
          result = num1.value + num2.value;
          break;
        case '-':
          result = num1.value - num2.value;
          break;
        case '*':
          result = num1.value * num2.value;
          break;
        case '/':
          if (num2.value === 0) {
            setMessage("Cannot divide by zero!");
            return;
          }
          result = num1.value / num2.value;
          if (!Number.isInteger(result)) {
            result = Number(result.toFixed(2));
          }
          break;
        default:
          return;
      }

      const newNumber: GameNumber = {
        id: `calc-${Date.now()}`,
        value: result,
        isUsed: false
      };

      const remainingNumbers = numbers.map(n => {
        if (n.id === num1.id || n.id === num2.id) return { ...n, isUsed: true };
        return n;
      });

      setNumbers([...remainingNumbers, newNumber]);
      setSelectedNumberId(null);
      setSelectedOperator(null);
      setMessage('');
    }
  };

  const handleOperatorClick = (op: Operator) => {
    if (gameState !== 'playing') return;
    if (['(', ')'].includes(op)) return;

    if (!selectedNumberId) {
      setMessage("Select a number first!");
      return;
    }

    setSelectedOperator(op);
    setMessage('');
  };

  const visibleNumbers = numbers.filter(n => !n.isUsed);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#0f172a] text-slate-100 font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="mb-8 text-center space-y-2">
        <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-indigo-400 to-teal-400 bg-clip-text text-transparent tracking-tight">
          NumCrunch
        </h1>

        {/* Difficulty Selector */}
        <div className="flex justify-center">
          <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map(level => (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                  difficulty === level
                    ? 'bg-indigo-500 text-white shadow-lg'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Game Card */}
      <div className="w-full max-w-lg bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        {/* Top Controls */}
        <div className="flex justify-between items-center mb-6">
          <Button
            variant="ghost"
            onClick={generateGame}
            className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-slate-500 hover:text-white"
          >
            <ArrowPathIcon className="w-4 h-4" />
            Reset
          </Button>

          <div className="text-center relative">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">Target</span>
            <div className="text-5xl font-mono font-bold text-white drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]">
              {target}
            </div>
          </div>

          <Button
            variant="ghost"
            onClick={() => setShowSolution(!showSolution)}
            className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-slate-500 hover:text-yellow-400"
          >
            <LightBulbIcon className="w-4 h-4" />
            Hint
          </Button>
        </div>

        {/* Solution Display */}
        {showSolution && (
          <div className={`mb-4 p-3 rounded-lg ${hasSolution ? 'bg-yellow-500/10 border border-yellow-500/30' : 'bg-rose-500/10 border border-rose-500/30'}`}>
            {hasSolution ? (
              <p className="text-yellow-400 text-sm font-mono text-center">
                💡 {solution}
              </p>
            ) : (
              <div className="text-center">
                <p className="text-rose-400 text-sm font-bold mb-2">
                  ❌ No solution possible
                </p>
                <Button
                  variant="accent"
                  onClick={generateGame}
                  className="text-xs"
                >
                  Skip to Next Puzzle
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Working Area */}
        <div className="h-16 mb-4 flex items-center justify-center gap-4 text-2xl font-mono text-slate-300">
          {selectedNumberId ? (
            <>
              <span className="text-white font-bold">{numbers.find(n => n.id === selectedNumberId)?.value}</span>
              {selectedOperator && <span className="text-teal-400">{selectedOperator}</span>}
              {selectedOperator && <span className="text-slate-600 animate-pulse">?</span>}
            </>
          ) : (
            <span className="text-slate-600 text-sm font-sans">Select a number to start...</span>
          )}
        </div>

        {/* Game Numbers */}
        <div className="grid grid-cols-4 gap-3 mb-8">
          {visibleNumbers.map((num) => (
            <button
              key={num.id}
              onClick={() => handleNumberClick(num.id)}
              disabled={gameState !== 'playing'}
              className={`
                aspect-square rounded-2xl text-2xl md:text-3xl font-bold font-mono
                transition-all duration-300 flex items-center justify-center relative group
                ${selectedNumberId === num.id
                  ? 'bg-indigo-500 text-white ring-4 ring-indigo-500/30 scale-105 z-10'
                  : 'bg-slate-700 text-slate-200 hover:bg-slate-600 border-b-4 border-slate-900 active:border-b-0 active:translate-y-[4px]'}
              `}
            >
              {num.value}
            </button>
          ))}
        </div>

        {/* Message / Status */}
        <div className="h-6 mb-4 text-center">
          {message && (
            <span className={`text-sm font-bold ${gameState === 'won' ? 'text-teal-400' : 'text-rose-400 animate-pulse'}`}>
              {message}
            </span>
          )}
        </div>

        {/* Operator Pad */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          {['+', '-', '*', '/'].map((op) => (
            <button
              key={op}
              onClick={() => handleOperatorClick(op as Operator)}
              disabled={gameState !== 'playing'}
              className={`
                text-xl font-mono py-3 rounded-xl transition-all border-b-2
                active:border-b-0 active:translate-y-[2px]
                ${selectedOperator === op
                  ? 'bg-teal-500 text-white border-teal-700'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border-slate-950'}
              `}
            >
              {op}
            </button>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="grid grid-cols-1 gap-4">
          {gameState === 'won' && (
            <Button
              variant="accent"
              onClick={generateGame}
              className="w-full"
            >
              <ArrowPathIcon className="w-5 h-5 inline mr-2" />
              Play Again
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
