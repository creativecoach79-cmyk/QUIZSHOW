import React, { useCallback } from 'react';
import { useGameState } from './hooks/useGameState';
import QuizBoard from './components/QuizBoard';
import QuestionView from './components/QuestionView';
import AnswerView from './components/AnswerView';
import AdminPanel from './components/AdminPanel';
import FinalJeopardy from './components/FinalJeopardy';
import { unlockAudio, sounds } from './utils/sound';

const App = () => {
  const gs = useGameState();

  const handleSelectQuestion = useCallback(
    (catIndex, qIndex) => {
      unlockAudio();
      if (gs.gameData.settings.soundEnabled) sounds.select();
      gs.selectQuestion(catIndex, qIndex);
    },
    [gs]
  );

  const handleShowAnswer = useCallback(() => {
    if (gs.gameData.settings.soundEnabled) sounds.correct();
    gs.showAnswer(gs.gameData.settings.autoMarkUsed);
  }, [gs]);

  const handleAdminClick = useCallback(() => {
    unlockAudio();
    gs.setView('admin');
  }, [gs]);

  const handleFinalJeopardyClick = useCallback(() => {
    unlockAudio();
    gs.startFinalJeopardy();
  }, [gs]);

  const handleReturnToBoard = useCallback(() => {
    gs.returnToBoard();
  }, [gs]);

  const { view, gameData, currentQuestion, currentCategory, adminAuthenticated, finalState } = gs;

  if (view === 'board') {
    return (
      <QuizBoard
        gameData={gameData}
        onSelectQuestion={handleSelectQuestion}
        onAdminClick={handleAdminClick}
        onFinalJeopardyClick={handleFinalJeopardyClick}
      />
    );
  }

  if (view === 'question' && currentQuestion && currentCategory) {
    return (
      <QuestionView
        question={currentQuestion}
        category={currentCategory}
        onShowAnswer={handleShowAnswer}
        onReturn={handleReturnToBoard}
        settings={gameData.settings}
      />
    );
  }

  if (view === 'answer' && currentQuestion && currentCategory) {
    return (
      <AnswerView
        question={currentQuestion}
        category={currentCategory}
        teams={gameData.teams}
        onAwardPoints={gs.awardPoints}
        onDeductPoints={gs.deductPoints}
        onReturn={handleReturnToBoard}
        settings={gameData.settings}
      />
    );
  }

  if (view === 'admin') {
    return (
      <AdminPanel
        gameData={gameData}
        authenticated={adminAuthenticated}
        onAuthenticate={gs.authenticateAdmin}
        onCancel={handleReturnToBoard}
        onLogout={gs.logoutAdmin}
        onUpdateQuestion={gs.updateQuestion}
        onUpdateCategoryName={gs.updateCategoryName}
        onUpdateFinalJeopardy={gs.updateFinalJeopardy}
        onUpdateTeam={gs.updateTeam}
        onAddTeam={gs.addTeam}
        onRemoveTeam={gs.removeTeam}
        onUpdateSettings={gs.updateSettings}
        onUpdateTitle={gs.updateTitle}
        onExport={gs.exportData}
        onImport={gs.importData}
        onRestoreDefaults={gs.restoreDefaults}
        onResetScores={gs.resetScores}
        onResetUsed={gs.resetUsedQuestions}
        onResetGame={gs.resetGame}
      />
    );
  }

  if (view === 'finalJeopardy') {
    return (
      <FinalJeopardy
        gameData={gameData}
        finalState={finalState}
        onSetBet={gs.setFinalBet}
        onAdvancePhase={gs.advanceFinalPhase}
        onSetResult={gs.setFinalResult}
        onApplyResults={gs.applyFinalResults}
        onReturn={handleReturnToBoard}
        soundEnabled={gameData.settings.soundEnabled}
      />
    );
  }

  // Fallback
  return (
    <QuizBoard
      gameData={gameData}
      onSelectQuestion={handleSelectQuestion}
      onAdminClick={handleAdminClick}
      onFinalJeopardyClick={handleFinalJeopardyClick}
    />
  );
};

export default App;
