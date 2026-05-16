import { useState } from 'react';
import { sounds } from '../utils/sound';

const AnswerView = ({ question, category, teams, onAwardPoints, onDeductPoints, onReturn, settings }) => {
  const { soundEnabled, wrongAnswerPenalty, wrongAnswerPoints } = settings;
  const [correctTeam, setCorrectTeam] = useState(null);
  const [wrongTeams, setWrongTeams] = useState(new Set());
  const [correctSelected, setCorrectSelected] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const selectCorrect = (teamId) => {
    if (correctSelected) return;
    setCorrectTeam(teamId);
    setCorrectSelected(true);
  };
  const selectNone = () => {
    if (correctSelected) return;
    setCorrectTeam(null);
    setCorrectSelected(true);
    if (soundEnabled) sounds.wrong();
  };
  const toggleWrong = (tid) =>
    setWrongTeams((prev) => { const n = new Set(prev); n.has(tid) ? n.delete(tid) : n.add(tid); return n; });

  const handleSubmit = () => {
    onAwardPoints(correctTeam, question.points);
    if (correctTeam && soundEnabled) sounds.scoreGain();
    if (wrongAnswerPenalty) wrongTeams.forEach((tid) => onDeductPoints(tid, wrongAnswerPoints));
    setSubmitted(true);
  };

  const awardedTeam = teams.find((t) => t.id === correctTeam);

  return (
    <div className="h-screen flex flex-col overflow-auto">
      {/* 헤더 */}
      <div className="flex-none flex items-center px-6 pt-5 pb-2 gap-4">
        <div className="text-center flex-1">
          <div className="font-bold text-lg" style={{ color: '#a78bfa' }}>{category.name}</div>
          <div className="text-gold text-3xl font-black">{question.points.toLocaleString()} 점</div>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-5 pb-3 space-y-3 max-w-4xl mx-auto w-full">
        {/* 문제 */}
        <section>
          <div className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: '#6d6a9c' }}>문 제</div>
          <div
            className="rounded-2xl px-5 py-4 text-white text-lg leading-relaxed"
            style={{ background: 'rgba(30,27,75,0.6)', border: '1px solid rgba(99,60,220,0.25)', backdropFilter: 'blur(8px)' }}
          >
            {question.question}
          </div>
        </section>

        {/* 정답 */}
        <section>
          <div className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: '#6d6a9c' }}>정 답</div>
          <div
            className="rounded-2xl px-6 py-4 text-center font-black text-2xl xl:text-3xl anim-pop-in"
            style={{
              background: 'linear-gradient(145deg, rgba(5,150,105,0.4), rgba(16,185,129,0.3))',
              border: '2px solid rgba(52,211,153,0.5)',
              color: '#6ee7b7',
              textShadow: '0 0 16px rgba(52,211,153,0.4)',
              backdropFilter: 'blur(8px)',
            }}
          >
            {question.answer}
          </div>
        </section>

        {/* 해설 */}
        <section>
          <div className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: '#6d6a9c' }}>해 설</div>
          <div
            className="rounded-2xl px-5 py-4 text-base leading-relaxed"
            style={{ background: 'rgba(30,27,75,0.5)', border: '1px solid rgba(99,60,220,0.2)', color: '#c4b5fd', backdropFilter: 'blur(8px)' }}
          >
            {question.explanation}
          </div>
        </section>

        {/* 교육 메시지 */}
        <section>
          <div className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: '#6d6a9c' }}>💡 교육 메시지</div>
          <div
            className="rounded-2xl px-5 py-4 text-base leading-relaxed italic"
            style={{
              background: 'linear-gradient(145deg, rgba(67,56,202,0.3), rgba(109,40,217,0.2))',
              border: '1px solid rgba(139,92,246,0.35)',
              color: '#e0d7ff',
              backdropFilter: 'blur(8px)',
            }}
          >
            "{question.educationMessage}"
          </div>
        </section>

        {/* 팀 점수 선택 */}
        {!submitted ? (
          <section className="space-y-3 pt-1">
            <div className="text-white font-black text-xl">
              {correctSelected ? '✅ 정답 팀 선택 완료' : '정답 팀을 선택하세요'}
            </div>
            <div className="flex gap-3 flex-wrap">
              {teams.map((team) => (
                <button
                  key={team.id}
                  onClick={() => selectCorrect(team.id)}
                  disabled={correctSelected}
                  className="py-4 px-7 rounded-2xl font-black text-lg transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-default text-white"
                  style={{
                    background: correctTeam === team.id
                      ? `linear-gradient(135deg, ${team.color}, ${team.color}cc)`
                      : `linear-gradient(135deg, ${team.color}55, ${team.color}77)`,
                    border: `2px solid ${team.color}${correctTeam === team.id ? 'ff' : '88'}`,
                    boxShadow: correctTeam === team.id ? `0 0 20px ${team.color}66` : 'none',
                    transform: correctTeam === team.id ? 'scale(1.05)' : undefined,
                  }}
                >
                  {team.name}
                  <span className="block text-sm opacity-80">+{question.points}점</span>
                </button>
              ))}
              <button
                onClick={selectNone}
                disabled={correctSelected}
                className="py-4 px-7 rounded-2xl font-black text-lg transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-default"
                style={{
                  background: correctSelected && !correctTeam ? 'rgba(100,116,139,0.6)' : 'rgba(30,27,75,0.6)',
                  border: `2px solid ${correctSelected && !correctTeam ? '#94a3b8' : 'rgba(100,116,139,0.3)'}`,
                  color: '#94a3b8',
                }}
              >
                오답 / 패스
                <span className="block text-sm opacity-70">점수 없음</span>
              </button>
            </div>

            {/* 오답 감점 */}
            {wrongAnswerPenalty && correctSelected && (
              <div className="pt-1">
                <div className="font-bold text-base mb-2" style={{ color: '#f87171' }}>
                  오답 팀 선택 (-{wrongAnswerPoints}점)
                </div>
                <div className="flex gap-2 flex-wrap">
                  {teams.filter((t) => t.id !== correctTeam).map((team) => (
                    <button
                      key={team.id}
                      onClick={() => toggleWrong(team.id)}
                      className="py-2 px-5 rounded-xl font-bold text-sm transition-all hover:scale-105 text-white"
                      style={{
                        background: wrongTeams.has(team.id) ? `${team.color}88` : `${team.color}33`,
                        border: `2px solid ${team.color}${wrongTeams.has(team.id) ? 'ff' : '55'}`,
                      }}
                    >
                      {team.name}
                      {wrongTeams.has(team.id) && <span className="block text-xs text-red-300">-{wrongAnswerPoints}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {correctSelected && (
              <div className="flex justify-center pt-2">
                <button
                  onClick={handleSubmit}
                  className="py-4 px-14 rounded-2xl font-black text-xl text-white transition-all hover:scale-105"
                  style={{
                    background: 'linear-gradient(135deg, #059669, #10b981)',
                    boxShadow: '0 6px 24px rgba(16,185,129,0.45)',
                  }}
                >
                  점수 반영 완료 ✓
                </button>
              </div>
            )}
          </section>
        ) : (
          <div className="text-center py-4 space-y-2 anim-pop-in">
            {awardedTeam ? (
              <div className="text-3xl font-black" style={{ color: awardedTeam.color, textShadow: `0 0 20px ${awardedTeam.color}88` }}>
                🎉 {awardedTeam.name} +{question.points}점!
              </div>
            ) : (
              <div className="text-xl font-bold" style={{ color: '#64748b' }}>점수 없이 종료</div>
            )}
          </div>
        )}
      </div>

      {/* 돌아가기 버튼 */}
      <div className="flex-none px-6 py-4 flex justify-center">
        <button
          onClick={onReturn}
          className="py-4 px-12 rounded-2xl font-black text-xl transition-all hover:scale-105 text-white"
          style={
            submitted
              ? { background: 'linear-gradient(135deg,#4338ca,#7c3aed)', boxShadow: '0 6px 24px rgba(99,60,220,0.4)' }
              : { background: 'rgba(30,27,75,0.6)', border: '1px solid rgba(99,60,220,0.3)', color: '#a78bfa' }
          }
        >
          ← 보드로 돌아가기
        </button>
      </div>
    </div>
  );
};

export default AnswerView;
