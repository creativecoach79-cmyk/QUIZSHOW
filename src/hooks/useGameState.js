import { useState, useEffect, useCallback } from 'react';
import { defaultGameData } from '../data/defaultGameData';

const STORAGE_KEY = 'jeopardy_game_v1';

const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

const mergeWithDefaults = (stored) => {
  const def = deepClone(defaultGameData);
  const result = {
    ...def,
    ...stored,
    settings: { ...def.settings, ...(stored.settings || {}) },
    finalJeopardy: { ...def.finalJeopardy, ...(stored.finalJeopardy || {}) },
  };
  // backward-compat: ensure answeredBy field exists on all questions
  result.categories.forEach((cat) =>
    cat.questions.forEach((q) => {
      if (q.answeredBy === undefined) q.answeredBy = null;
    })
  );
  return result;
};

export const useGameState = () => {
  const [gameData, setGameData] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return mergeWithDefaults(JSON.parse(raw));
    } catch (e) {}
    return deepClone(defaultGameData);
  });

  const [view, setView] = useState('board');
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [finalState, setFinalState] = useState({
    phase: 'betting',
    bets: {},
    results: {},
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameData));
    } catch (e) {}
  }, [gameData]);

  const update = useCallback((updater) => {
    setGameData((prev) => {
      const clone = deepClone(prev);
      return typeof updater === 'function' ? updater(clone) : { ...clone, ...updater };
    });
  }, []);

  const selectQuestion = useCallback((catIndex, qIndex) => {
    setSelectedQuestion({ catIndex, qIndex });
    setView('question');
  }, []);

  const showAnswer = useCallback(
    (autoMarkUsed) => {
      if (autoMarkUsed) {
        update((d) => {
          if (selectedQuestion) {
            d.categories[selectedQuestion.catIndex].questions[selectedQuestion.qIndex].used = true;
          }
          return d;
        });
      }
      setView('answer');
    },
    [selectedQuestion, update]
  );

  const awardPoints = useCallback(
    (teamId, points) => {
      update((d) => {
        if (teamId) {
          const team = d.teams.find((t) => t.id === teamId);
          if (team) team.score += points;
        }
        if (selectedQuestion) {
          const q = d.categories[selectedQuestion.catIndex].questions[selectedQuestion.qIndex];
          q.used = true;
          q.answeredBy = teamId ?? null;   // 어느 팀이 맞췄는지 기록
        }
        return d;
      });
    },
    [selectedQuestion, update]
  );

  const deductPoints = useCallback(
    (teamId, points) => {
      update((d) => {
        const team = d.teams.find((t) => t.id === teamId);
        if (team) team.score -= points;
        return d;
      });
    },
    [update]
  );

  const returnToBoard = useCallback(() => {
    setSelectedQuestion(null);
    setView('board');
  }, []);

  const resetUsedQuestions = useCallback(() => {
    update((d) => {
      d.categories.forEach((cat) => cat.questions.forEach((q) => (q.used = false)));
      if (d.finalJeopardy) d.finalJeopardy.played = false;
      return d;
    });
  }, [update]);

  const resetScores = useCallback(() => {
    update((d) => {
      d.teams.forEach((t) => (t.score = 0));
      return d;
    });
  }, [update]);

  const resetGame = useCallback(() => {
    update((d) => {
      d.teams.forEach((t) => (t.score = 0));
      d.categories.forEach((cat) => cat.questions.forEach((q) => (q.used = false)));
      if (d.finalJeopardy) d.finalJeopardy.played = false;
      return d;
    });
    setSelectedQuestion(null);
    setView('board');
  }, [update]);

  const restoreDefaults = useCallback(() => {
    setGameData(deepClone(defaultGameData));
    setSelectedQuestion(null);
    setView('board');
  }, []);

  const updateSettings = useCallback(
    (newSettings) => {
      update((d) => {
        d.settings = { ...d.settings, ...newSettings };
        return d;
      });
    },
    [update]
  );

  const updateTitle = useCallback(
    (title) => {
      update((d) => {
        d.title = title;
        return d;
      });
    },
    [update]
  );

  const updateTeam = useCallback(
    (teamId, changes) => {
      update((d) => {
        const t = d.teams.find((x) => x.id === teamId);
        if (t) Object.assign(t, changes);
        return d;
      });
    },
    [update]
  );

  const addTeam = useCallback(() => {
    update((d) => {
      if (d.teams.length >= 6) return d;
      const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];
      const num = d.teams.length + 1;
      d.teams.push({
        id: `team_${Date.now()}`,
        name: `${num}팀`,
        score: 0,
        color: colors[(d.teams.length) % colors.length],
      });
      return d;
    });
  }, [update]);

  const removeTeam = useCallback(
    (teamId) => {
      update((d) => {
        if (d.teams.length <= 2) return d;
        d.teams = d.teams.filter((t) => t.id !== teamId);
        return d;
      });
    },
    [update]
  );

  const updateQuestion = useCallback(
    (catIndex, qIndex, changes) => {
      update((d) => {
        Object.assign(d.categories[catIndex].questions[qIndex], changes);
        return d;
      });
    },
    [update]
  );

  const updateCategoryName = useCallback(
    (catIndex, name) => {
      update((d) => {
        d.categories[catIndex].name = name;
        return d;
      });
    },
    [update]
  );

  const updateFinalJeopardy = useCallback(
    (changes) => {
      update((d) => {
        d.finalJeopardy = { ...d.finalJeopardy, ...changes };
        return d;
      });
    },
    [update]
  );

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(gameData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quiz_data_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [gameData]);

  const importData = useCallback((jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.teams)) {
        return { success: false, error: '올바른 퀴즈 데이터 형식이 아닙니다. categories와 teams 배열이 필요합니다.' };
      }
      setGameData(mergeWithDefaults(parsed));
      return { success: true };
    } catch (e) {
      return { success: false, error: `JSON 파싱 오류: ${e.message}` };
    }
  }, []);

  const authenticateAdmin = useCallback((password) => {
    const ADMIN_PASSWORD = '1234';
    if (password === ADMIN_PASSWORD) {
      setAdminAuthenticated(true);
      return true;
    }
    return false;
  }, []);

  const logoutAdmin = useCallback(() => {
    setAdminAuthenticated(false);
    setView('board');
  }, []);

  const startFinalJeopardy = useCallback(() => {
    setFinalState({ phase: 'betting', bets: {}, results: {} });
    setView('finalJeopardy');
  }, []);

  const setFinalBet = useCallback((teamId, amount) => {
    setFinalState((prev) => ({ ...prev, bets: { ...prev.bets, [teamId]: amount } }));
  }, []);

  const advanceFinalPhase = useCallback((phase) => {
    setFinalState((prev) => ({ ...prev, phase }));
  }, []);

  const setFinalResult = useCallback((teamId, correct) => {
    setFinalState((prev) => ({ ...prev, results: { ...prev.results, [teamId]: correct } }));
  }, []);

  const applyFinalResults = useCallback(() => {
    update((d) => {
      d.teams.forEach((team) => {
        const bet = parseInt(finalState.bets[team.id] || 0, 10);
        const correct = finalState.results[team.id];
        if (correct === true) team.score += bet;
        else if (correct === false) team.score -= bet;
      });
      if (d.finalJeopardy) d.finalJeopardy.played = true;
      return d;
    });
  }, [finalState, update]);

  const currentQuestion =
    selectedQuestion
      ? gameData.categories[selectedQuestion.catIndex]?.questions[selectedQuestion.qIndex] ?? null
      : null;

  const currentCategory =
    selectedQuestion ? gameData.categories[selectedQuestion.catIndex] ?? null : null;

  return {
    gameData,
    view,
    setView,
    selectedQuestion,
    currentQuestion,
    currentCategory,
    adminAuthenticated,
    finalState,

    selectQuestion,
    showAnswer,
    awardPoints,
    deductPoints,
    returnToBoard,
    resetUsedQuestions,
    resetScores,
    resetGame,
    restoreDefaults,
    updateSettings,
    updateTitle,
    updateTeam,
    addTeam,
    removeTeam,
    updateQuestion,
    updateCategoryName,
    updateFinalJeopardy,
    exportData,
    importData,
    authenticateAdmin,
    logoutAdmin,
    startFinalJeopardy,
    setFinalBet,
    advanceFinalPhase,
    setFinalResult,
    applyFinalResults,
  };
};
