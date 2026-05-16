import { useState, useRef } from 'react';

const panelStyle = {
  background: 'rgba(30,27,75,0.55)',
  border: '1px solid rgba(99,60,220,0.25)',
  backdropFilter: 'blur(8px)',
};

const ConfirmButton = ({ label, confirmLabel, description, onConfirm, danger = false }) => {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl px-5 py-4" style={{ background: 'rgba(15,12,40,0.4)', border: '1px solid rgba(99,60,220,0.15)' }}>
      <div>
        <div className="font-bold text-base" style={{ color: danger ? '#f87171' : 'white' }}>{label}</div>
        {description && <div className="text-sm mt-0.5" style={{ color: '#6d6a9c' }}>{description}</div>}
      </div>
      {!confirming ? (
        <button onClick={() => setConfirming(true)}
          className="flex-none py-2 px-5 rounded-xl font-bold text-sm transition-all hover:scale-105"
          style={danger
            ? { background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)', color: '#fca5a5' }
            : { background: 'rgba(79,70,229,0.3)', border: '1px solid rgba(99,60,220,0.35)', color: '#c4b5fd' }
          }
        >{label}</button>
      ) : (
        <div className="flex gap-2 flex-none">
          <button onClick={() => { onConfirm(); setConfirming(false); }}
            className="py-2 px-4 rounded-xl font-bold text-sm text-white transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg,#dc2626,#ef4444)' }}
          >{confirmLabel || '확인'}</button>
          <button onClick={() => setConfirming(false)}
            className="py-2 px-4 rounded-xl font-bold text-sm transition-all"
            style={{ background: 'rgba(30,27,75,0.6)', border: '1px solid rgba(99,60,220,0.3)', color: '#6d6a9c' }}
          >취소</button>
        </div>
      )}
    </div>
  );
};

const DataManager = ({ onExport, onImport, onRestoreDefaults, onResetScores, onResetUsed, onResetGame }) => {
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = onImport(ev.target.result);
      if (result.success) { setImportSuccess(true); setImportError(''); setTimeout(() => setImportSuccess(false), 3000); }
      else { setImportError(result.error); setImportSuccess(false); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4 max-w-2xl">
      {/* Export/Import */}
      <div className="rounded-2xl p-5 space-y-4" style={panelStyle}>
        <div className="font-black text-lg" style={{ color: '#c4b5fd' }}>데이터 내보내기 / 가져오기</div>
        <div className="flex gap-3 flex-wrap">
          <button onClick={onExport}
            className="py-3 px-7 rounded-xl font-black text-base transition-all hover:scale-105 text-white"
            style={{ background: 'linear-gradient(135deg,#4338ca,#7c3aed)', boxShadow: '0 4px 16px rgba(99,60,220,0.4)' }}
          >📥 JSON 내보내기</button>
          <button onClick={() => fileRef.current?.click()}
            className="py-3 px-7 rounded-xl font-black text-base transition-all hover:scale-105 text-white"
            style={{ background: 'linear-gradient(135deg,#059669,#10b981)', boxShadow: '0 4px 16px rgba(16,185,129,0.4)' }}
          >📤 JSON 가져오기</button>
          <input type="file" accept=".json" ref={fileRef} onChange={handleFile} className="hidden" />
        </div>
        {importSuccess && (
          <div className="rounded-xl px-4 py-3 text-sm font-bold"
            style={{ background: 'rgba(5,150,105,0.2)', border: '1px solid rgba(52,211,153,0.4)', color: '#6ee7b7' }}>
            ✓ 데이터를 성공적으로 가져왔습니다.
          </div>
        )}
        {importError && (
          <div className="rounded-xl px-4 py-3 text-sm"
            style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
            오류: {importError}
          </div>
        )}
      </div>

      {/* 초기화 */}
      <div className="rounded-2xl p-5 space-y-3" style={panelStyle}>
        <div className="font-black text-lg" style={{ color: '#c4b5fd' }}>초기화</div>
        <ConfirmButton label="모든 점수 초기화" confirmLabel="점수 초기화" description="모든 팀의 점수를 0으로 되돌립니다." onConfirm={onResetScores} />
        <ConfirmButton label="사용 완료 문제 초기화" confirmLabel="문제 초기화" description="사용된 문제를 모두 미사용 상태로 되돌립니다." onConfirm={onResetUsed} />
        <ConfirmButton label="게임 전체 초기화" confirmLabel="전체 초기화" description="점수 + 사용된 문제 모두 초기화 (문제 내용 유지)" onConfirm={onResetGame} danger />
        <ConfirmButton label="기본값으로 복원" confirmLabel="기본값 복원" description="모든 데이터를 초기 기본값으로 되돌립니다." onConfirm={onRestoreDefaults} danger />
      </div>
    </div>
  );
};

export default DataManager;
