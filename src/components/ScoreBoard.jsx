const ScoreBoard = ({ teams, highlightId = null }) => {
  const sorted = [...teams].sort((a, b) => b.score - a.score);
  const max = Math.max(...teams.map((t) => t.score), 1);

  return (
    <div className="flex gap-3 justify-center flex-wrap">
      {sorted.map((team, rank) => {
        const isFirst = rank === 0 && team.score > 0;
        const isHL = team.id === highlightId;

        return (
          <div
            key={team.id}
            className={`relative flex flex-col items-center rounded-2xl px-5 py-3 min-w-[110px] transition-all duration-300 ${
              isHL ? 'scale-110' : ''
            }`}
            style={{
              background: `linear-gradient(145deg, ${team.color}25, ${team.color}45)`,
              border: `2px solid ${team.color}${isFirst ? 'cc' : '66'}`,
              boxShadow: isFirst
                ? `0 0 24px ${team.color}55, inset 0 1px 0 rgba(255,255,255,0.1)`
                : `0 4px 12px rgba(0,0,0,0.3)`,
            }}
          >
            {isFirst && (
              <span className="absolute -top-4 text-2xl anim-sparkle select-none">👑</span>
            )}
            <div className="text-white font-black text-base mt-1 tracking-wide">{team.name}</div>
            <div
              className="text-3xl font-black tabular-nums leading-tight mt-0.5"
              style={{ color: team.color, textShadow: `0 0 12px ${team.color}88` }}
            >
              {team.score.toLocaleString()}
            </div>
            <div className="text-xs mt-0.5" style={{ color: `${team.color}99` }}>점</div>

            {/* score bar */}
            <div className="w-full mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(team.score / max) * 100}%`,
                  background: `linear-gradient(90deg, ${team.color}aa, ${team.color})`,
                  boxShadow: `0 0 6px ${team.color}`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ScoreBoard;
