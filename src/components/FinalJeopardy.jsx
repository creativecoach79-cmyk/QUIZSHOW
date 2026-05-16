import React, { useState, useEffect, useRef } from 'react';
import { sounds } from '../utils/sound';

const FINAL_TIME = 60;

const BettingPhase = ({ teams, bets, onSetBet, onStart }) => {
  const allBet = teams.every((t) => bets[t.id] !== undefined);

  return (
    <div className="flex flex-col items-center justify-center min-h-full py-10 px-6 space-y-8">
      <div className="text-center">
        <div className="text-4xl mb-2">🏆</div>
        <h2 className="text-5xl font-black text-yellow-400">파이널 제퍼디</h2>
        <p className="text-slate-400 mt-3 text-lg">각 팀의 베팅 점수를 입력하세요</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl">
        {teams.map((team) => {
          const max = Math.max(team.score, 0);
          const bet = bets[team.id] ?? '';
          return (
            <div
              key={team.id}
              className="rounded-2xl p-5 space-y-3 text-center"
              style={{
                background: `linear-gradient(135deg, ${team.color}22, ${team.color}44)`,
                border: `2px solid ${team.color}88`,
              }}
            >
              <div className="text-xl font-black text-white">{team.name}</div>
              <div className="text-3xl font-black" style={{ color: team.color }}>
                {team.score.toLocaleString()}점
              </div>
              <div>
                <label className="text-slate-400 text-xs block mb-1">베팅 (0 ~ {max})</label>
                <input
                  type="number"
                  min={0}
                  max={max}
                  value={bet}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    if (!isNaN(v) && v >= 0 && v <= max) onSetBet(team.id, v);
                    else if (e.target.value === '') onSetBet(team.id, 0);
                  }}
                  placeholder="0"
                  className="w-full bg-slate-700 text-white rounded-xl px-3 py-3 text-xl font-black text-center focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
              <button
                onClick={() => onSetBet(team.id, max)}
                className="w-full py-1.5 rounded-lg text-sm font-bold text-slate-300 bg-slate-700 hover:bg-slate-600 transition-all"
              >
                전부 베팅
              </button>
            </div>
          );
        })}
      </div>

      <button
        onClick={onStart}
        disabled={!allBet}
        className="py-5 px-16 rounded-2xl font-black text-2xl text-slate-900 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl"
        style={{
          background: allBet ? 'linear-gradient(135deg, #facc15, #fb923c)' : '#4b5563',
          boxShadow: allBet ? '0 8px 30px rgba(250,204,21,0.4)' : 'none',
        }}
      >
        문제 공개 →
      </button>
    </div>
  );
};

const QuestionPhase = ({ finalJeopardy, onReveal, soundEnabled }) => {
  const [timeLeft, setTimeLeft] = useState(FINAL_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const intervalRef = useRef(null);
  const timeUpRef = useRef(false);

  useEffect(() => {
    if (isRunning && !isTimeUp) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsTimeUp(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, isTimeUp]);

  useEffect(() => {
    if (isTimeUp && !timeUpRef.current) {
      timeUpRef.current = true;
      if (soundEnabled) sounds.timerEnd();
    }
  }, [isTimeUp, soundEnabled]);

  useEffect(() => {
    if (isRunning && timeLeft <= 10 && timeLeft > 0 && soundEnabled) {
      sounds.tick();
    }
  }, [timeLeft]);

  const isWarning = timeLeft <= 10 && !isTimeUp;
  const pct = timeLeft / FINAL_TIME;

  return (
    <div className="flex flex-col items-center justify-center min-h-full py-10 px-6 space-y-6">
      <div className="text-center">
        <div className="text-slate-400 text-xl font-bold">{finalJeopardy.category}</div>
        <div className="text-5xl font-black text-yellow-400 mt-1">파이널 제퍼디</div>
      </div>

      <div
        className="max-w-4xl w-full rounded-3xl p-10 text-center shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #1e3a8a, #1e40af)',
          border: '2px solid rgba(255,255,255,0.15)',
        }}
      >
        <p className="text-2xl xl:text-3xl font-bold text-white leading-relaxed">
          {finalJeopardy.question}
        </p>
      </div>

      {/* Timer */}
      <div className="w-full max-w-xl">
        <div className="h-3 bg-slate-700 rounded-full overflow-hidden mb-4">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${pct * 100}%`,
              background: isTimeUp ? '#4b5563' : isWarning ? '#ef4444' : '#22c55e',
            }}
          />
        </div>
        <div className="flex items-center justify-center gap-8">
          <div
            className={`text-7xl font-black tabular-nums ${
              isTimeUp ? 'text-red-500' : isWarning ? 'text-red-400 animate-pulse' : 'text-white'
            }`}
          >
            {isTimeUp ? '⏰' : timeLeft}
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => setIsRunning((r) => !r)}
              disabled={isTimeUp}
              className={`py-3 px-8 rounded-xl font-bold text-lg transition-all hover:scale-105 disabled:opacity-40 ${
                isRunning ? 'bg-yellow-600 hover:bg-yellow-500' : 'bg-green-700 hover:bg-green-600'
              } text-white`}
            >
              {isRunning ? '⏸ 일시정지' : '▶ 시작'}
            </button>
            <button
              onClick={() => {
                clearInterval(intervalRef.current);
                setIsRunning(false);
                setIsTimeUp(false);
                setTimeLeft(FINAL_TIME);
                timeUpRef.current = false;
              }}
              className="py-3 px-8 rounded-xl font-bold text-lg bg-slate-700 hover:bg-slate-600 text-white transition-all"
            >
              🔄 리셋
            </button>
          </div>
        </div>
        {isTimeUp && <div className="text-center text-2xl font-black text-red-500 mt-3 animate-pulse">시간 종료!</div>}
      </div>

      <button
        onClick={onReveal}
        className="py-5 px-16 rounded-2xl font-black text-2xl text-slate-900 transition-all hover:scale-105 shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #facc15, #fb923c)',
          boxShadow: '0 8px 30px rgba(250,204,21,0.4)',
        }}
      >
        💡 정답 공개
      </button>
    </div>
  );
};

const AnswerPhase = ({ finalJeopardy, teams, bets, results, onSetResult, onApply, onDone }) => {
  const [applied, setApplied] = useState(false);
  const allJudged = teams.every((t) => results[t.id] !== undefined);

  const handleApply = () => {
    onApply();
    setApplied(true);
  };

  return (
    <div className="flex flex-col items-center min-h-full py-8 px-6 space-y-5 max-w-4xl mx-auto w-full">
      <div className="text-center">
        <div className="text-slate-400 text-lg">{finalJeopardy.category}</div>
        <div className="text-4xl font-black text-yellow-400">파이널 제퍼디 — 정답 공개</div>
      </div>

      <div className="w-full space-y-3">
        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">문제</div>
        <div className="bg-slate-800 rounded-xl px-5 py-4 text-white text-lg">{finalJeopardy.question}</div>

        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">정답</div>
        <div
          className="rounded-xl px-5 py-4 text-center font-black text-2xl"
          style={{ background: '#14532d', border: '2px solid #22c55e', color: '#86efac' }}
        >
          {finalJeopardy.answer}
        </div>

        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">해설</div>
        <div className="bg-slate-800 rounded-xl px-5 py-4 text-slate-200 text-base">{finalJeopardy.explanation}</div>

        <div className="bg-blue-900/40 rounded-xl px-5 py-4 text-blue-200 text-base italic border border-blue-700/50">
          "{finalJeopardy.educationMessage}"
        </div>
      </div>

      {/* Judge each team */}
      {!applied && (
        <div className="w-full space-y-3">
          <div className="text-white font-bold text-xl">팀별 정답 여부를 선택하세요</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {teams.map((team) => {
              const bet = bets[team.id] ?? 0;
              const res = results[team.id];
              return (
                <div
                  key={team.id}
                  className="rounded-2xl p-4 text-center space-y-2"
                  style={{
                    background: `${team.color}22`,
                    border: `2px solid ${res === true ? '#22c55e' : res === false ? '#ef4444' : team.color + '55'}`,
                  }}
                >
                  <div className="text-lg font-black text-white">{team.name}</div>
                  <div className="text-sm text-slate-400">베팅: {bet.toLocaleString()}점</div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onSetResult(team.id, true)}
                      className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${
                        res === true ? 'bg-green-600 text-white ring-2 ring-white' : 'bg-slate-700 text-slate-300 hover:bg-green-800'
                      }`}
                    >
                      정답
                    </button>
                    <button
                      onClick={() => onSetResult(team.id, false)}
                      className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${
                        res === false ? 'bg-red-700 text-white ring-2 ring-white' : 'bg-slate-700 text-slate-300 hover:bg-red-900'
                      }`}
                    >
                      오답
                    </button>
                  </div>
                  {res === true && <div className="text-green-400 text-sm font-bold">+{bet.toLocaleString()}점</div>}
                  {res === false && <div className="text-red-400 text-sm font-bold">-{bet.toLocaleString()}점</div>}
                </div>
              );
            })}
          </div>
          {allJudged && (
            <div className="flex justify-center pt-2">
              <button
                onClick={handleApply}
                className="py-4 px-12 rounded-2xl font-black text-xl text-slate-900 transition-all hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
              >
                점수 반영 및 결과 보기 →
              </button>
            </div>
          )}
        </div>
      )}

      {applied && (
        <div className="flex justify-center pt-2">
          <button
            onClick={onDone}
            className="py-4 px-12 rounded-2xl font-black text-xl text-white bg-yellow-600 hover:bg-yellow-500 transition-all hover:scale-105"
          >
            결과 보기 →
          </button>
        </div>
      )}
    </div>
  );
};

const WinnerScreen = ({ teams, onReturn, soundEnabled }) => {
  const sorted = [...teams].sort((a, b) => b.score - a.score);
  const maxScore = sorted[0]?.score ?? 0;
  const winners = sorted.filter((t) => t.score === maxScore);
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    if (!played && soundEnabled) {
      sounds.victory();
      setPlayed(true);
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-full py-10 px-6 space-y-8 text-center">
      {/* Animated stars */}
      <div className="text-7xl animate-bounce">🏆</div>

      <div>
        <div className="text-3xl text-yellow-300 font-bold mb-3">최종 우승!</div>
        {winners.map((w) => (
          <div
            key={w.id}
            className="text-6xl xl:text-7xl font-black mb-2 animate-bounce-in"
            style={{ color: w.color, filter: `drop-shadow(0 0 20px ${w.color})` }}
          >
            {w.name}
          </div>
        ))}
        <div className="text-3xl text-yellow-400 font-black mt-2">{maxScore.toLocaleString()}점</div>
      </div>

      {/* All scores */}
      <div className="w-full max-w-2xl space-y-2">
        <div className="text-slate-400 font-bold text-lg mb-3">최종 순위</div>
        {sorted.map((team, rank) => (
          <div
            key={team.id}
            className="flex items-center justify-between rounded-xl px-5 py-3"
            style={{
              background: `${team.color}22`,
              border: `2px solid ${team.color}${rank === 0 ? 'ff' : '55'}`,
            }}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl font-black text-slate-400">
                {rank === 0 ? '🥇' : rank === 1 ? '🥈' : rank === 2 ? '🥉' : `${rank + 1}위`}
              </span>
              <span className="text-xl font-black text-white">{team.name}</span>
            </div>
            <span className="text-2xl font-black" style={{ color: team.color }}>
              {team.score.toLocaleString()}점
            </span>
          </div>
        ))}
      </div>

      <button
        onClick={onReturn}
        className="py-4 px-12 rounded-2xl font-black text-xl bg-slate-700 hover:bg-slate-600 text-white transition-all hover:scale-105"
      >
        보드로 돌아가기
      </button>
    </div>
  );
};

const FinalJeopardy = ({
  gameData,
  finalState,
  onSetBet,
  onAdvancePhase,
  onSetResult,
  onApplyResults,
  onReturn,
  soundEnabled,
}) => {
  const { finalJeopardy, teams } = gameData;
  const { phase, bets, results } = finalState;

  const handleStart = () => {
    if (soundEnabled) sounds.select();
    onAdvancePhase('question');
  };

  const handleReveal = () => {
    onAdvancePhase('answer');
  };

  const handleApply = () => {
    onApplyResults();
  };

  const handleDone = () => {
    onAdvancePhase('results');
  };

  return (
    <div className="h-screen bg-slate-900 overflow-auto">
      {/* Back button */}
      {phase !== 'results' && (
        <div className="fixed top-4 left-4 z-10">
          <button
            onClick={onReturn}
            className="py-2 px-5 rounded-xl font-bold bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          >
            ← 보드로
          </button>
        </div>
      )}

      {phase === 'betting' && (
        <BettingPhase teams={teams} bets={bets} onSetBet={onSetBet} onStart={handleStart} />
      )}
      {phase === 'question' && (
        <QuestionPhase finalJeopardy={finalJeopardy} onReveal={handleReveal} soundEnabled={soundEnabled} />
      )}
      {phase === 'answer' && (
        <AnswerPhase
          finalJeopardy={finalJeopardy}
          teams={teams}
          bets={bets}
          results={results}
          onSetResult={onSetResult}
          onApply={handleApply}
          onDone={handleDone}
        />
      )}
      {phase === 'results' && (
        <WinnerScreen teams={teams} onReturn={onReturn} soundEnabled={soundEnabled} />
      )}
    </div>
  );
};

export default FinalJeopardy;
