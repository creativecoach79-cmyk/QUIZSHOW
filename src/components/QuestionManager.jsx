import { useState, useEffect, useRef } from 'react';

const inputStyle = {
  background: 'rgba(15,12,40,0.6)',
  border: '1px solid rgba(99,60,220,0.3)',
  color: 'white',
};

const AutoTextarea = ({ value, onChange, placeholder, rows = 2 }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) { ref.current.style.height = 'auto'; ref.current.style.height = ref.current.scrollHeight + 'px'; }
  }, [value]);
  return (
    <textarea ref={ref} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      rows={rows} style={inputStyle}
      className="w-full rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-purple-500 overflow-hidden"
    />
  );
};

const QuestionEditor = ({ question, catIndex, qIndex, onUpdate }) => {
  const [draft, setDraft] = useState({ ...question });
  const timer = useRef(null);
  useEffect(() => { setDraft({ ...question }); }, [question.id]);

  const set = (key) => (val) => {
    const next = { ...draft, [key]: val };
    setDraft(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const tl = parseInt(next.timeLimit, 10);
      onUpdate(catIndex, qIndex, { ...next, timeLimit: isNaN(tl)||tl<1?30:tl });
    }, 600);
  };

  return (
    <div className="rounded-2xl p-4 space-y-3" style={{ background: 'rgba(15,12,40,0.5)', border: '1px solid rgba(99,60,220,0.2)' }}>
      <div className="flex items-center gap-3">
        <span className="font-black text-lg px-3 py-1 rounded-lg" style={{ background: 'rgba(67,56,202,0.5)', color: '#fbbf24' }}>
          {draft.points}점
        </span>
        <label className="flex items-center gap-2 text-sm cursor-pointer ml-auto" style={{ color: '#6d6a9c' }}>
          <input type="checkbox" checked={draft.used} onChange={(e) => set('used')(e.target.checked)} className="w-4 h-4 rounded" />
          사용 완료 처리
        </label>
        <span className="text-xs" style={{ color: '#4a4880' }}>✓ 입력 후 자동저장</span>
      </div>

      {[
        { key: 'question', label: '문제', rows: 2 },
        { key: 'answer', label: '정답', rows: 1 },
        { key: 'explanation', label: '해설', rows: 2 },
        { key: 'educationMessage', label: '💡 교육 메시지', rows: 2 },
      ].map(({ key, label, rows }) => (
        <div key={key}>
          <div className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: '#6d6a9c' }}>{label}</div>
          <AutoTextarea value={draft[key]} onChange={set(key)} placeholder={label} rows={rows} />
        </div>
      ))}

      <div className="flex gap-4">
        {[{ key: 'timeLimit', label: '제한시간(초)' }, { key: 'points', label: '점수' }].map(({ key, label }) => (
          <div key={key}>
            <div className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: '#6d6a9c' }}>{label}</div>
            <input type="number" min={key==='timeLimit'?5:0} value={draft[key]}
              onChange={(e) => set(key)(parseInt(e.target.value,10)||draft[key])}
              className="w-24 rounded-xl px-3 py-2 text-sm font-black focus:outline-none focus:ring-1 focus:ring-purple-500"
              style={inputStyle}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

const QuestionManager = ({ categories, onUpdateQuestion, onUpdateCategoryName, onUpdateFinalJeopardy, finalJeopardy }) => {
  const [activeCat, setActiveCat] = useState(0);
  const [catName, setCatName] = useState(categories[0]?.name||'');
  const [openQ, setOpenQ] = useState(null);
  const [showFinal, setShowFinal] = useState(false);
  const [finalDraft, setFinalDraft] = useState({ ...finalJeopardy });
  const finalTimer = useRef(null);

  useEffect(() => { setCatName(categories[activeCat]?.name||''); setOpenQ(null); }, [activeCat]);

  const commitCat = () => {
    const t = catName.trim();
    if (t && t !== categories[activeCat]?.name) onUpdateCategoryName(activeCat, t);
  };

  const setFinal = (key) => (val) => {
    const next = { ...finalDraft, [key]: val };
    setFinalDraft(next);
    clearTimeout(finalTimer.current);
    finalTimer.current = setTimeout(() => onUpdateFinalJeopardy(next), 600);
  };

  const tabBtn = (active) => ({
    padding: '0.5rem 1rem',
    borderRadius: '0.75rem',
    fontWeight: 700,
    fontSize: '0.875rem',
    transition: 'all 0.15s',
    background: active ? 'linear-gradient(135deg,#4338ca,#7c3aed)' : 'rgba(15,12,40,0.5)',
    border: active ? 'none' : '1px solid rgba(99,60,220,0.25)',
    color: active ? 'white' : '#6d6a9c',
    cursor: 'pointer',
  });

  return (
    <div className="space-y-4">
      {/* 카테고리 탭 */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat, idx) => (
          <button key={cat.id} onClick={() => { setActiveCat(idx); setShowFinal(false); }} style={tabBtn(activeCat===idx&&!showFinal)}>
            {cat.name}
          </button>
        ))}
        <button onClick={() => setShowFinal((s)=>!s)} style={tabBtn(showFinal)}>🏆 파이널</button>
      </div>

      {!showFinal ? (
        <>
          {/* 카테고리 이름 */}
          <div className="flex gap-2 items-center rounded-xl px-4 py-3" style={{ background: 'rgba(15,12,40,0.5)', border: '1px solid rgba(99,60,220,0.2)' }}>
            <span className="text-sm font-black whitespace-nowrap" style={{ color: '#6d6a9c' }}>카테고리명:</span>
            <input value={catName} onChange={(e) => setCatName(e.target.value)} onBlur={commitCat} onKeyDown={(e) => e.key==='Enter'&&commitCat()}
              className="flex-1 rounded-xl px-3 py-2 text-base font-black focus:outline-none focus:ring-1 focus:ring-purple-500"
              style={inputStyle}
            />
            <span className="text-xs whitespace-nowrap" style={{ color: '#4a4880' }}>Enter로 저장</span>
          </div>

          {/* 문제 목록 */}
          <div className="space-y-2">
            {categories[activeCat]?.questions
              .slice().sort((a,b)=>a.points-b.points)
              .map((q) => {
                const qIdx = categories[activeCat].questions.indexOf(q);
                const isOpen = openQ===qIdx;
                return (
                  <div key={q.id} className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(99,60,220,0.25)' }}>
                    <button
                      onClick={() => setOpenQ(isOpen?null:qIdx)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left transition-all"
                      style={{ background: isOpen ? 'rgba(67,56,202,0.3)' : 'rgba(15,12,40,0.5)' }}
                    >
                      <span className="flex-none font-black text-sm px-2 py-0.5 rounded-lg" style={{ background: 'rgba(67,56,202,0.5)', color: '#fbbf24' }}>
                        {q.points}점
                      </span>
                      <span className="flex-1 text-sm truncate" style={{ color: '#c4b5fd' }}>{q.question}</span>
                      {q.used && <span className="flex-none text-xs rounded-full px-2 py-0.5" style={{ background: 'rgba(99,60,220,0.3)', color: '#a78bfa' }}>사용됨</span>}
                      <span className="flex-none text-sm" style={{ color: '#4a4880' }}>{isOpen?'▲':'▼'}</span>
                    </button>
                    {isOpen && (
                      <div className="p-3" style={{ background: 'rgba(10,8,32,0.4)' }}>
                        <QuestionEditor question={q} catIndex={activeCat} qIndex={qIdx} onUpdate={onUpdateQuestion} />
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </>
      ) : (
        <div className="rounded-2xl p-5 space-y-3" style={{ background: 'rgba(15,12,40,0.6)', border: '1px solid rgba(139,92,246,0.3)' }}>
          <div className="font-black text-lg" style={{ color: '#a78bfa' }}>🏆 파이널 제퍼디</div>
          {[
            { key:'category', label:'카테고리', rows:1 },
            { key:'question', label:'문제', rows:3 },
            { key:'answer', label:'정답', rows:1 },
            { key:'explanation', label:'해설', rows:2 },
            { key:'educationMessage', label:'💡 교육 메시지', rows:2 },
          ].map(({ key, label, rows }) => (
            <div key={key}>
              <div className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: '#6d6a9c' }}>{label}</div>
              {rows===1
                ? <input value={finalDraft[key]} onChange={(e) => setFinal(key)(e.target.value)}
                    className="w-full rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:ring-1 focus:ring-purple-500"
                    style={inputStyle} />
                : <AutoTextarea value={finalDraft[key]} onChange={setFinal(key)} rows={rows} />
              }
            </div>
          ))}
          <p className="text-xs" style={{ color: '#4a4880' }}>✓ 입력하면 자동저장됩니다.</p>
        </div>
      )}
    </div>
  );
};

export default QuestionManager;
