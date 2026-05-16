import { useState, useEffect, useRef } from 'react';
import { sounds } from '../utils/sound';

const QuestionView = ({ question, category, onShowAnswer, onReturn, settings }) => {
  const { timeLimit } = question;
  const { soundEnabled, autoStartTimer } = settings;

  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [isRunning, setIsRunning] = useState(autoStartTimer);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const intervalRef = useRef(null);
  const timeUpSoundRef = useRef(false);

  useEffect(() => {
    if (isRunning && !isTimeUp) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) { setIsRunning(false); setIsTimeUp(true); return 0; }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, isTimeUp]);

  useEffect(() => {
    if (isTimeUp && !timeUpSoundRef.current) {
      timeUpSoundRef.current = true;
      if (soundEnabled) sounds.timerEnd();
    }
  }, [isTimeUp, soundEnabled]);

  useEffect(() => {
    if (isRunning && timeLeft <= 10 && timeLeft > 0 && soundEnabled) sounds.tick();
  }, [timeLeft]);

  const resetTimer = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setIsTimeUp(false);
    setTimeLeft(timeLimit);
    timeUpSoundRef.current = false;
  };

  const pct = timeLeft / timeLimit;
  const isWarning = timeLeft <= 10 && !isTimeUp;
  const timerColor = isTimeUp ? '#64748b' : isWarning ? '#f87171' : '#34d399';

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* 헤더 */}
      <div className="flex-none flex items-center justify-between px-6 pt-5 pb-2">
        <button
          onClick={onReturn}
          className="font-bold text-base px-4 py-2 rounded-xl transition-all hover:scale-105"
          style={{ background: 'rgba(79,70,229,0.3)', border: '1px solid rgba(139,92,246,0.3)', color: '#c4b5fd' }}
        >
          ← 보드
        </button>

        <div className="text-center">
          <div className="font-bold text-lg" style={{ color: '#a78bfa' }}>{category.name}</div>
          <div className="text-gold text-4xl font-black" style={{ filter: 'drop-shadow(0 0 12px rgba(251,191,36,0.6))' }}>
            {question.points.toLocaleString()} 점
          </div>
        </div>

        <div className="w-20" />
      </div>

      {/* 문제 카드 */}
      <div className="flex-1 flex items-center justify-center px-8 py-4 min-h-0">
        <div
          className="max-w-4xl w-full rounded-3xl p-10 text-center anim-float-in"
          style={{
            background: 'linear-gradient(145deg, rgba(67,56,202,0.55), rgba(109,40,217,0.4))',
            border: '2px solid rgba(139,92,246,0.4)',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 20px 60px rgba(79,46,220,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
          }}
        >
          <p className="text-2xl xl:text-3xl 2xl:text-4xl font-black text-white leading-relaxed">
            {question.question}
          </p>
        </div>
      </div>

      {/* 타이머 영역 */}
      <div className="flex-none px-8 pb-4 space-y-3">
        {/* 진행 바 */}
        <div className="h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${pct * 100}%`, background: timerColor, boxShadow: `0 0 8px ${timerColor}` }}
          />
        </div>

        <div className="flex items-center justify-center gap-8">
          {/* 숫자 타이머 */}
          <div className="text-center min-w-[110px]">
            {isTimeUp ? (
              <div className="text-5xl font-black text-red-400 anim-shimmer">⏰</div>
            ) : (
              <div
                className={`text-7xl xl:text-8xl font-black tabular-nums leading-none ${isWarning ? 'anim-shimmer' : ''}`}
                style={{ color: timerColor, textShadow: `0 0 20px ${timerColor}88` }}
              >
                {timeLeft}
              </div>
            )}
            {isTimeUp && <div className="text-red-400 font-black text-xl mt-1">시간 종료!</div>}
          </div>

          {/* 컨트롤 */}
          <div className="flex flex-col gap-2">
            <button
              onClick={() => !isTimeUp && setIsRunning((r) => !r)}
              disabled={isTimeUp}
              className="py-3 px-8 rounded-xl font-black text-lg transition-all hover:scale-105 disabled:opacity-30 text-white"
              style={{
                background: isRunning
                  ? 'linear-gradient(135deg,#f59e0b,#ef4444)'
                  : 'linear-gradient(135deg,#059669,#10b981)',
                boxShadow: isRunning
                  ? '0 4px 16px rgba(245,158,11,0.4)'
                  : '0 4px 16px rgba(16,185,129,0.4)',
              }}
            >
              {isRunning ? '⏸ 일시정지' : '▶ 시작'}
            </button>
            <button
              onClick={resetTimer}
              className="py-3 px-8 rounded-xl font-bold text-base transition-all hover:scale-105"
              style={{ background: 'rgba(79,70,229,0.35)', border: '1px solid rgba(139,92,246,0.3)', color: '#c4b5fd' }}
            >
              🔄 리셋
            </button>
          </div>
        </div>
      </div>

      {/* 정답 보기 버튼 */}
      <div className="flex-none px-6 py-4 flex justify-center">
        <button
          onClick={onShowAnswer}
          className="py-5 px-16 rounded-2xl font-black text-2xl xl:text-3xl text-white transition-all hover:scale-105"
          style={{
            background: 'linear-gradient(135deg, #fbbf24, #f59e0b, #fb923c)',
            boxShadow: '0 8px 32px rgba(251,191,36,0.5)',
            color: '#1a1040',
          }}
        >
          💡 정답 보기
        </button>
      </div>
    </div>
  );
};

export default QuestionView;
