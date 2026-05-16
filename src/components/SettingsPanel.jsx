import { useState } from 'react';

const panelStyle = {
  background: 'rgba(30,27,75,0.55)',
  border: '1px solid rgba(99,60,220,0.25)',
  backdropFilter: 'blur(8px)',
};

const Toggle = ({ label, desc, checked, onChange }) => (
  <label className="flex items-start justify-between gap-4 cursor-pointer group">
    <div>
      <div className="font-bold text-base text-white group-hover:text-purple-300 transition-colors">{label}</div>
      {desc && <div className="text-sm mt-0.5" style={{ color: '#6d6a9c' }}>{desc}</div>}
    </div>
    <div
      onClick={() => onChange(!checked)}
      className="flex-none mt-0.5 w-14 h-7 rounded-full transition-all duration-200 relative cursor-pointer"
      style={{ background: checked ? '#7c3aed' : 'rgba(30,27,75,0.8)', border: '1px solid rgba(99,60,220,0.4)' }}
    >
      <div
        className="absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all duration-200"
        style={{ left: checked ? '1.75rem' : '0.125rem', boxShadow: checked ? '0 0 8px #7c3aedaa' : 'none' }}
      />
    </div>
  </label>
);

const NumInput = ({ label, desc, value, onChange, min = 0, max = 9999 }) => (
  <div>
    <div className="font-bold text-base text-white">{label}</div>
    {desc && <div className="text-sm mb-2" style={{ color: '#6d6a9c' }}>{desc}</div>}
    <input
      type="number" value={value} min={min} max={max}
      onChange={(e) => { const v = parseInt(e.target.value,10); if(!isNaN(v)&&v>=min&&v<=max) onChange(v); }}
      className="rounded-xl px-4 py-2 w-32 text-lg font-black focus:outline-none"
      style={{ background: 'rgba(15,12,40,0.6)', border: '1px solid rgba(99,60,220,0.35)', color: 'white' }}
    />
  </div>
);

const SettingsPanel = ({ settings, title, onUpdateSettings, onUpdateTitle }) => {
  const [titleDraft, setTitleDraft] = useState(title);
  const [titleSaved, setTitleSaved] = useState(false);

  const saveTitle = () => {
    if (!titleDraft.trim()) return;
    onUpdateTitle(titleDraft.trim());
    setTitleSaved(true);
    setTimeout(() => setTitleSaved(false), 2000);
  };

  const set = (key) => (val) => onUpdateSettings({ [key]: val });

  return (
    <div className="space-y-4 max-w-2xl">
      {/* 제목 */}
      <div className="rounded-2xl p-5 space-y-3" style={panelStyle}>
        <div className="font-black text-lg" style={{ color: '#c4b5fd' }}>게임 제목</div>
        <div className="flex gap-3">
          <input value={titleDraft} onChange={(e) => { setTitleDraft(e.target.value); setTitleSaved(false); }}
            onKeyDown={(e) => e.key === 'Enter' && saveTitle()}
            className="flex-1 rounded-xl px-4 py-3 text-base font-bold focus:outline-none"
            style={{ background: 'rgba(15,12,40,0.6)', border: '1px solid rgba(99,60,220,0.35)', color: 'white' }}
          />
          <button onClick={saveTitle}
            className="px-6 rounded-xl font-black text-sm transition-all hover:scale-105 text-white"
            style={titleSaved
              ? { background: 'linear-gradient(135deg,#059669,#10b981)' }
              : { background: 'linear-gradient(135deg,#4338ca,#7c3aed)' }
            }
          >{titleSaved ? '✓ 저장됨' : '저장'}</button>
        </div>
      </div>

      {/* 타이머 */}
      <div className="rounded-2xl p-5 space-y-4" style={panelStyle}>
        <div className="font-black text-lg" style={{ color: '#c4b5fd' }}>타이머 설정</div>
        <NumInput label="기본 제한시간 (초)" desc="문제별 설정이 없을 때 사용" value={settings.defaultTimeLimit} onChange={set('defaultTimeLimit')} min={5} max={300} />
        <Toggle label="타이머 자동 시작" desc="문제 화면이 열리면 자동으로 타이머가 시작됩니다." checked={settings.autoStartTimer} onChange={set('autoStartTimer')} />
        <Toggle label="정답 공개 시 자동 사용 완료" desc="정답 보기 버튼을 누르면 해당 문제가 바로 사용 완료 처리됩니다." checked={settings.autoMarkUsed} onChange={set('autoMarkUsed')} />
      </div>

      {/* 효과음 */}
      <div className="rounded-2xl p-5 space-y-4" style={panelStyle}>
        <div className="font-black text-lg" style={{ color: '#c4b5fd' }}>효과음</div>
        <Toggle label="효과음 ON / OFF" desc="문제 선택음, 정답음, 타이머음 등이 재생됩니다." checked={settings.soundEnabled} onChange={set('soundEnabled')} />
      </div>

      {/* 오답 감점 */}
      <div className="rounded-2xl p-5 space-y-4" style={panelStyle}>
        <div className="font-black text-lg" style={{ color: '#c4b5fd' }}>오답 감점</div>
        <Toggle label="오답 감점 활성화" desc="오답 팀을 선택하면 점수가 차감됩니다." checked={settings.wrongAnswerPenalty} onChange={set('wrongAnswerPenalty')} />
        {settings.wrongAnswerPenalty && (
          <NumInput label="감점 점수" value={settings.wrongAnswerPoints} onChange={set('wrongAnswerPoints')} min={0} max={9999} />
        )}
      </div>
    </div>
  );
};

export default SettingsPanel;
