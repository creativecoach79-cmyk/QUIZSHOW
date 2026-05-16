import { useState } from 'react';
import QuestionManager from './QuestionManager';
import TeamManager from './TeamManager';
import SettingsPanel from './SettingsPanel';
import DataManager from './DataManager';

const ADMIN_PASSWORD = '1234';

const TABS = [
  { id: 'teams',     label: '👥 팀 설정',   desc: '팀 수 · 이름 · 점수' },
  { id: 'questions', label: '📝 문제 편집',  desc: '문제 · 정답 · 해설 수정' },
  { id: 'settings',  label: '⚙️ 게임 설정', desc: '타이머 · 효과음 · 감점' },
  { id: 'data',      label: '💾 데이터',     desc: '내보내기 · 초기화' },
];

/* ── 비밀번호 화면 ── */
const PasswordPrompt = ({ onSubmit, onCancel }) => {
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!onSubmit(pw)) { setError('비밀번호가 틀렸습니다.'); setPw(''); }
  };

  return (
    <div className="h-screen flex items-center justify-center p-6">
      <div
        className="rounded-3xl p-10 w-full max-w-sm text-center space-y-6"
        style={{
          background: 'rgba(30,27,75,0.7)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(139,92,246,0.35)',
          boxShadow: '0 20px 60px rgba(79,46,220,0.4)',
        }}
      >
        <div className="text-6xl">🔐</div>
        <div>
          <h2 className="text-3xl font-black text-white">관리자 모드</h2>
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="text-sm mt-2 underline underline-offset-2 transition-colors"
            style={{ color: '#6d6a9c' }}
          >
            {showHint ? '힌트 숨기기' : '비밀번호 힌트 보기'}
          </button>
          {showHint && (
            <div className="mt-2 font-black text-xl tracking-widest" style={{ color: '#fbbf24' }}>
              힌트: 1234
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={pw}
            onChange={(e) => { setPw(e.target.value); setError(''); }}
            placeholder="비밀번호 입력"
            autoFocus
            className="w-full rounded-xl px-5 py-4 text-center text-2xl font-bold tracking-widest focus:outline-none"
            style={{
              background: 'rgba(15,12,40,0.6)',
              border: '2px solid rgba(139,92,246,0.4)',
              color: 'white',
            }}
          />
          {error && <div className="font-bold text-red-400">{error}</div>}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-4 rounded-xl font-bold text-lg transition-all hover:opacity-80"
              style={{ background: 'rgba(30,27,75,0.6)', border: '1px solid rgba(99,60,220,0.3)', color: '#a78bfa' }}
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 py-4 rounded-xl font-black text-lg transition-all hover:scale-105 text-white"
              style={{ background: 'linear-gradient(135deg,#4338ca,#7c3aed)', boxShadow: '0 4px 20px rgba(99,60,220,0.4)' }}
            >
              입장 →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ── 메인 패널 ── */
const AdminPanel = ({
  gameData, authenticated,
  onAuthenticate, onCancel, onLogout,
  onUpdateQuestion, onUpdateCategoryName, onUpdateFinalJeopardy,
  onUpdateTeam, onAddTeam, onRemoveTeam,
  onUpdateSettings, onUpdateTitle,
  onExport, onImport, onRestoreDefaults, onResetScores, onResetUsed, onResetGame,
}) => {
  const [activeTab, setActiveTab] = useState('teams');

  if (!authenticated) {
    return <PasswordPrompt onSubmit={onAuthenticate} onCancel={onCancel} />;
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* 헤더 */}
      <div
        className="flex-none flex items-center justify-between px-5 py-3"
        style={{ background: 'rgba(15,12,40,0.8)', borderBottom: '1px solid rgba(99,60,220,0.25)', backdropFilter: 'blur(12px)' }}
      >
        <h2 className="text-xl font-black flex items-center gap-2" style={{ color: '#c4b5fd' }}>
          ⚙️ 관리자 모드
        </h2>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="py-2 px-5 rounded-xl font-black text-base transition-all hover:scale-105 text-white"
            style={{ background: 'linear-gradient(135deg,#4338ca,#7c3aed)', boxShadow: '0 4px 14px rgba(99,60,220,0.4)' }}
          >
            ← 보드로
          </button>
          <button
            onClick={onLogout}
            className="py-2 px-4 rounded-xl font-bold text-sm transition-all"
            style={{ background: 'rgba(30,27,75,0.6)', border: '1px solid rgba(99,60,220,0.3)', color: '#6d6a9c' }}
          >
            🔒
          </button>
        </div>
      </div>

      {/* 탭 */}
      <div
        className="flex-none flex overflow-x-auto"
        style={{ background: 'rgba(10,8,32,0.6)', borderBottom: '1px solid rgba(99,60,220,0.2)' }}
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex-none px-6 py-3 font-bold text-sm whitespace-nowrap transition-all"
            style={{
              color: activeTab === tab.id ? '#c4b5fd' : '#4a4880',
              borderBottom: activeTab === tab.id ? '2px solid #7c3aed' : '2px solid transparent',
              background: activeTab === tab.id ? 'rgba(79,70,229,0.15)' : 'transparent',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 콘텐츠 */}
      <div className="flex-1 overflow-auto">
        <div className="p-5 max-w-4xl mx-auto">
          {activeTab === 'teams' && (
            <TeamManager teams={gameData.teams} onUpdateTeam={onUpdateTeam} onAddTeam={onAddTeam} onRemoveTeam={onRemoveTeam} />
          )}
          {activeTab === 'questions' && (
            <QuestionManager
              categories={gameData.categories} finalJeopardy={gameData.finalJeopardy}
              onUpdateQuestion={onUpdateQuestion} onUpdateCategoryName={onUpdateCategoryName} onUpdateFinalJeopardy={onUpdateFinalJeopardy}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsPanel settings={gameData.settings} title={gameData.title} onUpdateSettings={onUpdateSettings} onUpdateTitle={onUpdateTitle} />
          )}
          {activeTab === 'data' && (
            <DataManager onExport={onExport} onImport={onImport} onRestoreDefaults={onRestoreDefaults} onResetScores={onResetScores} onResetUsed={onResetUsed} onResetGame={onResetGame} />
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
