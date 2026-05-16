import ScoreBoard from './ScoreBoard';

const POINTS = [100, 200, 300, 400, 500];

const UsedCell = ({ question, pts, teams }) => {
  const team = question?.answeredBy
    ? teams.find((t) => t.id === question.answeredBy)
    : null;

  if (team) {
    return (
      <div
        className="w-full h-full rounded-2xl flex flex-col items-center justify-center gap-1 px-1"
        style={{
          background: `linear-gradient(145deg, ${team.color}28, ${team.color}48)`,
          border: `2px solid ${team.color}77`,
          boxShadow: `inset 0 0 12px ${team.color}22`,
        }}
      >
        <div className="w-4 h-4 rounded-full" style={{ background: team.color, boxShadow: `0 0 6px ${team.color}` }} />
        <span className="font-black text-xs xl:text-sm text-center leading-tight px-1" style={{ color: team.color }}>
          {team.name}
        </span>
        <span className="text-xs font-bold" style={{ color: `${team.color}99` }}>+{pts}</span>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full rounded-2xl flex flex-col items-center justify-center gap-1"
      style={{ background: 'rgba(15,12,40,0.6)', border: '2px solid rgba(99,60,220,0.15)' }}
    >
      <span className="text-slate-600 text-2xl">✓</span>
      <span className="text-slate-700 text-xs">{pts}</span>
    </div>
  );
};

const QuizBoard = ({ gameData, onSelectQuestion, onAdminClick, onFinalJeopardyClick }) => {
  const { title, categories, teams, finalJeopardy } = gameData;
  const allUsed = categories.every((cat) => cat.questions.every((q) => q.used));

  return (
    <div className="h-screen flex flex-col overflow-hidden select-none">
      {/* ── 헤더 ── */}
      <header className="flex-none py-3 px-5 flex items-center justify-between">
        <div className="w-36" />
        <h1 className="text-gold text-3xl xl:text-4xl 2xl:text-5xl font-black tracking-wider text-center flex-1">
          {title}
        </h1>
        <div className="w-36 flex justify-end">
          <button
            onClick={onAdminClick}
            className="flex items-center gap-2 font-bold py-2 px-4 rounded-xl text-base transition-all hover:scale-105"
            style={{
              background: 'rgba(79,70,229,0.3)',
              border: '1px solid rgba(139,92,246,0.4)',
              color: '#c4b5fd',
            }}
          >
            ⚙️ <span className="hidden sm:inline">관리자</span>
          </button>
        </div>
      </header>

      {/* ── 점수판 ── */}
      <div className="flex-none px-5 pb-3">
        <ScoreBoard teams={teams} />
      </div>

      {/* ── 보드 그리드 ── */}
      <div className="flex-1 px-4 pb-2 min-h-0">
        <div
          className="h-full grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${categories.length}, 1fr)`,
            gridTemplateRows: `auto repeat(${POINTS.length}, 1fr)`,
          }}
        >
          {/* 카테고리 헤더 */}
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-center rounded-2xl px-2 py-2 text-center font-black text-sm xl:text-base leading-tight"
              style={{
                background: 'linear-gradient(145deg, rgba(67,56,202,0.7), rgba(91,33,182,0.5))',
                border: '1px solid rgba(139,92,246,0.4)',
                backdropFilter: 'blur(8px)',
                color: '#c4b5fd',
                textShadow: '0 0 10px rgba(196,181,253,0.5)',
              }}
            >
              {cat.name}
            </div>
          ))}

          {/* 문제 셀 */}
          {POINTS.map((pts) =>
            categories.map((cat, catIdx) => {
              const qIdx = cat.questions.findIndex((q) => q.points === pts);
              const question = qIdx >= 0 ? cat.questions[qIdx] : null;
              const isUsed = question?.used ?? true;

              if (isUsed) {
                return (
                  <div key={`${cat.id}-${pts}`} className="rounded-2xl overflow-hidden">
                    <UsedCell question={question} pts={pts} teams={teams} />
                  </div>
                );
              }

              return (
                <button
                  key={`${cat.id}-${pts}`}
                  onClick={() => onSelectQuestion(catIdx, qIdx)}
                  className="board-cell rounded-2xl flex items-center justify-center font-black"
                >
                  <span
                    className="text-2xl xl:text-3xl 2xl:text-4xl tabular-nums"
                    style={{ textShadow: '0 0 16px rgba(251,191,36,0.7)' }}
                  >
                    {pts.toLocaleString()}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ── 하단 버튼 ── */}
      <div className="flex-none px-5 py-2 flex gap-3 justify-center items-center flex-wrap">
        {allUsed && (
          <span className="text-yellow-400 font-black text-lg anim-shimmer">✨ 모든 문제 완료!</span>
        )}
        {!finalJeopardy?.played && (
          <button
            onClick={onFinalJeopardyClick}
            className="font-black py-2 px-7 rounded-xl text-lg transition-all hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
              boxShadow: '0 4px 20px rgba(124,58,237,0.5)',
              color: 'white',
            }}
          >
            🏆 파이널 제퍼디
          </button>
        )}
        {finalJeopardy?.played && (
          <span className="font-bold" style={{ color: '#a78bfa' }}>파이널 제퍼디 완료 ✓</span>
        )}
      </div>
    </div>
  );
};

export default QuizBoard;
