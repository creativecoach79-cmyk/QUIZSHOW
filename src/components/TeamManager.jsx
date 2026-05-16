import { useState, useEffect } from 'react';

const PRESET_COLORS = ['#3B82F6','#EF4444','#10B981','#F59E0B','#8B5CF6','#EC4899'];

const card = (color) => ({
  background: `linear-gradient(145deg, ${color}18, ${color}30)`,
  border: `2px solid ${color}55`,
});

const TeamRow = ({ team, canDelete, onUpdate, onDelete }) => {
  const [name, setName] = useState(team.name);
  useEffect(() => { setName(team.name); }, [team.name]);

  const commit = () => {
    const t = name.trim();
    if (t && t !== team.name) onUpdate(team.id, { name: t });
    else setName(team.name);
  };

  return (
    <div className="flex items-center gap-3 rounded-2xl px-4 py-3" style={card(team.color)}>
      {/* color picker */}
      <div className="relative group flex-none">
        <div
          className="w-9 h-9 rounded-full cursor-pointer transition-all hover:scale-110"
          style={{ background: team.color, boxShadow: `0 0 10px ${team.color}88` }}
        />
        <div
          className="absolute left-0 top-11 z-20 hidden group-hover:flex flex-wrap gap-1.5 rounded-2xl p-2 shadow-2xl w-40"
          style={{ background: 'rgba(15,12,40,0.95)', border: '1px solid rgba(99,60,220,0.4)', backdropFilter: 'blur(12px)' }}
        >
          {PRESET_COLORS.map((c) => (
            <button key={c} onClick={() => onUpdate(team.id, { color: c })}
              className="w-8 h-8 rounded-full transition-all hover:scale-110"
              style={{ background: c, outline: team.color === c ? '3px solid white' : 'none', outlineOffset: '2px' }}
            />
          ))}
          <input type="color" value={team.color} onChange={(e) => onUpdate(team.id, { color: e.target.value })}
            className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" title="직접 선택" />
        </div>
      </div>

      {/* name */}
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        className="flex-1 rounded-xl px-3 py-2 text-lg font-black focus:outline-none min-w-0"
        style={{ background: 'rgba(15,12,40,0.5)', border: '1px solid rgba(99,60,220,0.25)', color: 'white' }}
      />

      {/* score ±100 */}
      <div className="flex items-center gap-1 flex-none">
        <button onClick={() => onUpdate(team.id, { score: Math.max(0, team.score - 100) })}
          className="w-8 h-8 rounded-lg font-black text-lg flex items-center justify-center transition-all hover:scale-110"
          style={{ background: 'rgba(239,68,68,0.3)', color: '#fca5a5' }}>−</button>
        <input type="number" value={team.score}
          onChange={(e) => { const v = parseInt(e.target.value, 10); if (!isNaN(v)) onUpdate(team.id, { score: v }); }}
          className="w-20 rounded-lg px-2 py-1.5 text-base font-black text-center focus:outline-none"
          style={{ background: 'rgba(15,12,40,0.6)', border: '1px solid rgba(99,60,220,0.25)', color: 'white' }}
        />
        <button onClick={() => onUpdate(team.id, { score: team.score + 100 })}
          className="w-8 h-8 rounded-lg font-black text-lg flex items-center justify-center transition-all hover:scale-110"
          style={{ background: 'rgba(16,185,129,0.3)', color: '#6ee7b7' }}>+</button>
        <span className="text-xs ml-1" style={{ color: '#6d6a9c' }}>점</span>
      </div>

      {canDelete && (
        <button onClick={() => onDelete(team.id)}
          className="flex-none w-8 h-8 rounded-lg font-bold text-lg flex items-center justify-center transition-all hover:scale-110"
          style={{ background: 'rgba(239,68,68,0.2)', color: '#f87171' }}>×</button>
      )}
    </div>
  );
};

const TeamManager = ({ teams, onUpdateTeam, onAddTeam, onRemoveTeam }) => {
  const count = teams.length;

  const handleSetCount = (n) => {
    if (n > count) { for (let i = count; i < n; i++) onAddTeam(); }
    else { teams.slice(n).forEach((t) => onRemoveTeam(t.id)); }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      {/* 팀 수 */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(30,27,75,0.55)', border: '1px solid rgba(99,60,220,0.25)', backdropFilter: 'blur(8px)' }}>
        <div className="font-black text-lg mb-3" style={{ color: '#c4b5fd' }}>참가 팀 수 선택</div>
        <div className="flex gap-2">
          {[2,3,4,5,6].map((n) => (
            <button key={n} onClick={() => handleSetCount(n)}
              className="flex-1 py-4 rounded-xl font-black text-2xl transition-all hover:scale-105"
              style={
                count === n
                  ? { background: 'linear-gradient(135deg,#fbbf24,#fb923c)', color: '#1a1040', boxShadow: '0 4px 20px rgba(251,191,36,0.4)' }
                  : { background: 'rgba(15,12,40,0.5)', border: '1px solid rgba(99,60,220,0.25)', color: '#4a4880' }
              }
            >{n}</button>
          ))}
        </div>
        <p className="text-sm mt-2" style={{ color: '#4a4880' }}>현재 {count}팀 참가 중</p>
      </div>

      {/* 팀 목록 */}
      <div className="rounded-2xl p-5 space-y-3" style={{ background: 'rgba(30,27,75,0.55)', border: '1px solid rgba(99,60,220,0.25)', backdropFilter: 'blur(8px)' }}>
        <div className="flex items-center justify-between">
          <div className="font-black text-lg" style={{ color: '#c4b5fd' }}>팀 이름 · 점수 설정</div>
          <span className="text-xs" style={{ color: '#4a4880' }}>이름 입력 후 Enter = 자동저장</span>
        </div>
        {teams.map((team) => (
          <TeamRow key={team.id} team={team} canDelete={count > 2} onUpdate={onUpdateTeam} onDelete={onRemoveTeam} />
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => teams.forEach((t) => onUpdateTeam(t.id, { score: 0 }))}
          className="text-sm underline underline-offset-2 transition-colors"
          style={{ color: '#f87171' }}
        >
          모든 점수 0으로 초기화
        </button>
      </div>
    </div>
  );
};

export default TeamManager;
