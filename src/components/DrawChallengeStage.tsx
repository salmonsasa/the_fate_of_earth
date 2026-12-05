import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  Gem,
  Home,
  RotateCcw,
  Scissors,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  FOOL_CARD,
  QUIZ_QUESTIONS,
  SDG_METADATA,
  TABLE_BACKDROP_IMAGE,
  TAROT_DECK,
  TarotCard,
} from '../data/tarotData';
import { soundEngine } from '../utils/sound';
import { TarotCardView } from './TarotCardView';

type DrawSubPhase = 'DRAW' | 'INTERPRET' | 'QUIZ' | 'QUIZ_SUCCESS' | 'QUIZ_FAIL';
type HintPhase = 'CLOSED' | 'REVEAL' | 'SHUFFLE' | 'PICK' | 'RESULT';

interface HintCardEntry {
  uid: string;
  card: TarotCard;
  isTarget: boolean;
}

interface DrawChallengeStageProps {
  isMuted: boolean;
  onToggleMute: () => void;
  onBackToTitle: () => void;
  onCardDrawn: (card: TarotCard) => void;
  onUnlockProphecy: (payload: {
    card: TarotCard;
    shards: number;
    unlockedAchievementIds: string[];
  }) => void;
}

const FAN_OFFSETS = [
  { rotate: -12, translateY: 14 },
  { rotate: -4, translateY: 3 },
  { rotate: 4, translateY: 3 },
  { rotate: 12, translateY: 14 },
];

const SLOT_LEFT_PCT = ['0%', '35%', '70%'];

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const DrawChallengeStage: React.FC<DrawChallengeStageProps> = ({
  isMuted,
  onToggleMute,
  onBackToTitle,
  onCardDrawn,
  onUnlockProphecy,
}) => {
  const [shuffledCards, setShuffledCards] = useState<TarotCard[]>(() =>
    shuffleArray(TAROT_DECK)
  );
  const [subPhase, setSubPhase] = useState<DrawSubPhase>('DRAW');
  const [pickedSlot, setPickedSlot] = useState<number | null>(null);
  const [selectedCard, setSelectedCard] = useState<TarotCard>(shuffledCards[0]);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [shards, setShards] = useState(0);
  const [backdropFailed, setBackdropFailed] = useState(false);

  // Per-question Hint (3-card Tarot vs Fool shuffle) state
  const [hintUsed, setHintUsed] = useState(false);
  const [hintPhase, setHintPhase] = useState<HintPhase>('CLOSED');
  const [hintCards, setHintCards] = useState<HintCardEntry[]>([]);
  const [hintPositions, setHintPositions] = useState<number[]>([0, 1, 2]);
  const [hintCardsFlipped, setHintCardsFlipped] = useState(false);
  const [hintCountdown, setHintCountdown] = useState(2);
  const [pickedHintIdx, setPickedHintIdx] = useState<number | null>(null);
  const [swappingPair, setSwappingPair] = useState<[number, number] | null>(null);

  // Option elimination state
  const [isEliminatingOption, setIsEliminatingOption] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [eliminateNotice, setEliminateNotice] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  const resetQuestionHintState = useCallback(() => {
    clearAllTimers();
    setHintUsed(false);
    setHintPhase('CLOSED');
    setHintCards([]);
    setHintPositions([0, 1, 2]);
    setHintCardsFlipped(false);
    setHintCountdown(2);
    setPickedHintIdx(null);
    setSwappingPair(null);
    setIsEliminatingOption(false);
    setEliminatedOptions([]);
    setEliminateNotice(null);
  }, [clearAllTimers]);

  const questions = useMemo(() => QUIZ_QUESTIONS[selectedCard.sdg], [selectedCard.sdg]);
  const currentQuestion = questions[questionIndex];
  const sdgMeta = SDG_METADATA[selectedCard.sdg];

  const handleDrawSlot = useCallback((slotIdx: number) => {
    if (subPhase !== 'DRAW' || pickedSlot !== null) return;
    const drawn = shuffledCards[slotIdx];
    setPickedSlot(slotIdx);
    setSelectedCard(drawn);
    onCardDrawn(drawn);
    soundEngine.playCardDraw();

    const t1 = window.setTimeout(() => {
      setSubPhase('INTERPRET');
      const t2 = window.setTimeout(() => {
        setIsCardFlipped(true);
        soundEngine.playCardFlip();
      }, 120);
      timersRef.current.push(t2);
    }, 260);
    timersRef.current.push(t1);
  }, [onCardDrawn, pickedSlot, shuffledCards, subPhase]);

  const handleRandomDraw = useCallback(() => {
    const slot = Math.floor(Math.random() * shuffledCards.length);
    handleDrawSlot(slot);
  }, [handleDrawSlot, shuffledCards.length]);

  const handleStartQuiz = useCallback(() => {
    soundEngine.playChoiceSelect();
    setQuestionIndex(0);
    setSelectedOption(null);
    setShards(0);
    resetQuestionHintState();
    setSubPhase('QUIZ');
  }, [resetQuestionHintState]);

  const handleOpenHintMinigame = () => {
    if (subPhase !== 'QUIZ' || hintUsed || selectedOption !== null || hintPhase !== 'CLOSED') {
      return;
    }
    clearAllTimers();
    soundEngine.playCardDraw();

    const entries: HintCardEntry[] = shuffleArray([
      { uid: `target-${questionIndex}`, card: selectedCard, isTarget: true },
      { uid: `fool-a-${questionIndex}`, card: FOOL_CARD, isTarget: false },
      { uid: `fool-b-${questionIndex}`, card: FOOL_CARD, isTarget: false },
    ]);

    setHintCards(entries);
    setHintPositions([0, 1, 2]);
    setPickedHintIdx(null);
    setSwappingPair(null);
    setHintCountdown(2);
    setHintCardsFlipped(true);
    setHintPhase('REVEAL');

    const tCountdown = window.setTimeout(() => {
      setHintCountdown(1);
    }, 1000);

    // After 2 seconds: flip face-down and begin shuffle
    const tFlipDown = window.setTimeout(() => {
      setHintCountdown(0);
      setHintCardsFlipped(false);
      soundEngine.playCardFlip();
      setHintPhase('SHUFFLE');
    }, 2000);

    timersRef.current.push(tCountdown, tFlipDown);

    // Run 5 visible shuffle swaps starting at 2450ms
    const swapStartMs = 2450;
    const swapStepMs = 340;
    const totalSwaps = 5;
    let currentPositions = [0, 1, 2];

    for (let s = 0; s < totalSwaps; s++) {
      const a = Math.floor(Math.random() * 3);
      let b = Math.floor(Math.random() * 3);
      while (b === a) b = (b + 1) % 3;
      const next = [...currentPositions];
      const tmp = next[a];
      next[a] = next[b];
      next[b] = tmp;
      currentPositions = next;
      const snapshot = [...next];

      const tSwap = window.setTimeout(() => {
        setHintPositions(snapshot);
        setSwappingPair([a, b]);
        soundEngine.playCardHover();
      }, swapStartMs + s * swapStepMs);
      timersRef.current.push(tSwap);
    }

    const tPickReady = window.setTimeout(() => {
      setSwappingPair(null);
      setHintPhase('PICK');
    }, swapStartMs + totalSwaps * swapStepMs + 320);
    timersRef.current.push(tPickReady);
  };

  const handlePickHintCard = (entryIdx: number) => {
    if (hintPhase !== 'PICK' || pickedHintIdx !== null) return;
    setPickedHintIdx(entryIdx);
    setHintCardsFlipped(true);
    setHintUsed(true);
    setHintPhase('RESULT');
    soundEngine.playCardFlip();

    const tSound = window.setTimeout(() => {
      if (hintCards[entryIdx]?.isTarget) {
        soundEngine.playShardGain();
      } else {
        soundEngine.playWrongAnswer();
      }
    }, 260);
    timersRef.current.push(tSound);
  };

  const handleCloseHintResult = () => {
    const wonTarget = pickedHintIdx !== null && hintCards[pickedHintIdx]?.isTarget;
    setHintPhase('CLOSED');
    if (wonTarget) {
      soundEngine.playChoiceSelect();
      setIsEliminatingOption(true);
      setEliminateNotice('占卜命中守護牌！請點選下方一條你想刪去的選項。');
    } else {
      soundEngine.playChoiceSelect();
      setEliminateNotice('抽中愚者牌，本題未獲得提示，請憑實力作答！');
    }
  };

  const handleOptionClick = useCallback((optIdx: number) => {
    if (subPhase !== 'QUIZ' || selectedOption !== null || hintPhase !== 'CLOSED') return;
    if (eliminatedOptions.includes(optIdx)) return;

    if (isEliminatingOption) {
      if (optIdx === currentQuestion.correctIndex) {
        soundEngine.playChoiceSelect();
        setEliminateNotice('此選項閃耀真理微光，受到神諭保護無法刪去！請改選其他選項。');
        return;
      }
      soundEngine.playShardGain();
      setEliminatedOptions((prev) => [...prev, optIdx]);
      setIsEliminatingOption(false);
      setEliminateNotice(`已成功刪去選項 ${optIdx + 1}，請從剩餘選項中選出正確答案！`);
      return;
    }

    setSelectedOption(optIdx);
    const isCorrect = optIdx === currentQuestion.correctIndex;
    if (isCorrect) {
      setShards((prev) => prev + 1);
      soundEngine.playShardGain();
    } else {
      soundEngine.playWrongAnswer();
    }
  }, [currentQuestion.correctIndex, eliminatedOptions, hintPhase, isEliminatingOption, selectedOption, subPhase]);

  const handleNextQuestion = useCallback(() => {
    if (selectedOption === null) return;
    if (questionIndex + 1 < questions.length) {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      resetQuestionHintState();
    } else {
      clearAllTimers();
      if (shards >= 5) {
        soundEngine.playAchievementUnlock();
        setSubPhase('QUIZ_SUCCESS');
      } else {
        soundEngine.playWrongAnswer();
        setSubPhase('QUIZ_FAIL');
      }
    }
  }, [clearAllTimers, questionIndex, questions.length, resetQuestionHintState, selectedOption, shards]);

  const handleRetryChallengeOnly = () => {
    soundEngine.playChoiceSelect();
    setQuestionIndex(0);
    setSelectedOption(null);
    setShards(0);
    resetQuestionHintState();
    setSubPhase('QUIZ');
  };

  const handleRedrawCard = () => {
    const reshuffled = shuffleArray(TAROT_DECK);
    setShuffledCards(reshuffled);
    setPickedSlot(null);
    setIsCardFlipped(false);
    setQuestionIndex(0);
    setSelectedOption(null);
    setShards(0);
    resetQuestionHintState();
    setSubPhase('DRAW');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.repeat || hintPhase !== 'CLOSED') return;

      if (subPhase === 'DRAW' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleRandomDraw();
      } else if (subPhase === 'INTERPRET' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleStartQuiz();
      } else if (subPhase === 'QUIZ') {
        if (selectedOption === null) {
          if (['1', '2', '3', '4'].includes(e.key)) {
            const idx = Number(e.key) - 1;
            if (currentQuestion.options[idx] && !eliminatedOptions.includes(idx)) {
              handleOptionClick(idx);
            }
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNextQuestion();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentQuestion.options,
    eliminatedOptions,
    handleNextQuestion,
    handleOptionClick,
    handleRandomDraw,
    handleStartQuiz,
    hintPhase,
    selectedOption,
    subPhase,
  ]);

  const unlockedAchIds: string[] = [];
  if (shards >= 5) unlockedAchIds.push('shard-collector-5');
  if (shards === 10) unlockedAchIds.push('shard-master-10');

  const pickedHintWon = pickedHintIdx !== null && Boolean(hintCards[pickedHintIdx]?.isTarget);

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#0b1614] text-[#f3eee3]">
      {!backdropFailed && (
        <img
          src={TABLE_BACKDROP_IMAGE}
          alt="永續塔羅占卜桌"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-24"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(19,40,35,0.68)_0%,rgba(11,22,20,0.92)_72%,rgba(7,14,12,0.98)_100%)]"
      />

      {/* Minimal Top HUD */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
        <div className="flex items-center gap-3 rounded-xl border border-[#f3eee3]/12 bg-[#10201c]/90 px-3.5 py-2 text-xs">
          <button
            type="button"
            onClick={onBackToTitle}
            className="flex items-center gap-1.5 text-[#cfc7b8] hover:text-white whitespace-nowrap shrink-0"
          >
            <Home className="h-3.5 w-3.5" />
            <span>回到主畫面</span>
          </button>
          {subPhase !== 'DRAW' && (
            <>
              <span className="text-[#f3eee3]/20" aria-hidden="true">/</span>
              <span style={{ color: sdgMeta.accentHex }} className="font-semibold whitespace-nowrap shrink-0">
                SDG {sdgMeta.number} · {sdgMeta.titleZh}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {subPhase === 'QUIZ' && (
            <div className="flex items-center gap-2 rounded-xl border border-[#d4a853]/35 bg-[#10201c]/90 px-3.5 py-2 text-xs font-mono-num">
              <Gem className="h-3.5 w-3.5 text-[#d4a853]" />
              <span>碎片 {shards} / 5</span>
              <span className="text-[#f3eee3]/25" aria-hidden="true">|</span>
              <span>第 {questionIndex + 1}/10 題</span>
            </div>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? '開啟音效' : '靜音'}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#f3eee3]/12 bg-[#10201c]/90 text-[#e9e1d2] hover:border-[#d4a853]/45"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 pb-10 pt-2 sm:px-8">
        {/* STEP 1: DRAW TAROT */}
        {subPhase === 'DRAW' && (
          <section className="flex w-full flex-col items-center text-center">
            <p className="text-xs tracking-[0.22em] text-[#d4a853]">
              第一階段 · 抽牌環節
            </p>
            <h2 className="mt-2 font-display text-balance text-3xl font-bold text-[#f7f2e7] sm:text-4xl">
              從四大永續神諭中抽取一張命運牌
            </h2>
            <p className="mt-2 max-w-lg text-sm text-[#cfc7b8]">
              每張牌對應一項聯合國永續目標：潔淨能源（SDG 7）、氣候行動（SDG 13）、海洋保育（SDG 14）或陸域生態（SDG 15）。
            </p>

            <div className="mt-8 flex items-end justify-center gap-2 sm:gap-4">
              {shuffledCards.map((card, idx) => {
                const offset = FAN_OFFSETS[idx];
                const isPicked = pickedSlot === idx;
                const isDimmed = pickedSlot !== null && !isPicked;
                return (
                  <div
                    key={card.id}
                    onMouseEnter={() => soundEngine.playCardHover()}
                    style={{
                      transform: `translateY(${isPicked ? -18 : offset.translateY}px) rotate(${
                        isPicked ? 0 : offset.rotate
                      }deg)`,
                    }}
                    className={`transition-transform duration-200 hover:-translate-y-4 ${
                      isDimmed ? 'opacity-30' : 'opacity-100'
                    }`}
                  >
                    <TarotCardView
                      card={card}
                      isFlipped={false}
                      size="sm"
                      interactive
                      onClick={() => handleDrawSlot(idx)}
                      className="w-20 sm:w-28 md:w-32"
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-10">
              <button
                type="button"
                onClick={handleRandomDraw}
                className="min-h-[48px] rounded-xl bg-[#d4a853] px-7 py-3 text-sm font-semibold text-[#111a17] shadow-lg transition-transform duration-150 hover:scale-[1.02] hover:bg-[#e2b969]"
              >
                隨機感應抽牌
              </button>
            </div>
          </section>
        )}

        {/* STEP 2: INTERPRET CARD + SDG DILEMMA */}
        {subPhase === 'INTERPRET' && (
          <section className="grid w-full items-center gap-8 md:grid-cols-[auto_1fr] md:gap-12">
            <div className="flex flex-col items-center">
              <TarotCardView card={selectedCard} isFlipped={isCardFlipped} size="lg" />
              <div className="mt-3 text-xs text-[#b5ae9f]">
                {selectedCard.keywords.join(' · ')}
              </div>
            </div>

            <div className="rounded-2xl border border-[#d4a853]/30 bg-[#122420]/95 p-6 sm:p-8">
              <div className="text-xs font-medium text-[#d4a853]">
                <span>牌意揭示</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span style={{ color: sdgMeta.accentHex }}>
                  SDG {sdgMeta.number} {sdgMeta.titleZh}（{sdgMeta.titleEn}）
                </span>
              </div>

              <h2 className="mt-2 font-display text-3xl font-bold text-[#f7f2e7]">
                {selectedCard.arcanaNumber} · {selectedCard.nameZh}
                <span className="ml-2.5 text-lg font-normal text-[#cfc7b8]">正位牌意</span>
              </h2>

              <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#e6dfd1] sm:text-base">
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#d4a853]">
                    正位塔羅牌意
                  </h3>
                  <p className="mt-1.5">{selectedCard.uprightMeaning}</p>
                </div>

                <div className="border-t border-[#f3eee3]/10 pt-4">
                  <h3 className="text-xs font-semibold tracking-wider text-[#d4a853]">
                    對應 SDGs 議題與現實困境
                  </h3>
                  <p className="mt-1.5">{selectedCard.sdgOracle}</p>
                  <p className="mt-2 rounded-xl bg-[#0c1916] px-4 py-3 text-xs leading-relaxed text-[#cfc7b8]">
                    <span className="font-semibold text-[#f2d07d]">當前困境：</span>
                    {sdgMeta.dilemma}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleRedrawCard}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#f3eee3]/15 px-4 py-2 text-xs text-[#cfc7b8] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  重抽主題牌
                </button>
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  className="flex min-h-[48px] items-center gap-2 rounded-xl bg-[#d4a853] px-6 py-3 text-sm font-semibold text-[#111a17] transition-transform duration-150 hover:scale-[1.02] hover:bg-[#e2b969]"
                >
                  進入 10 題永續挑戰
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* STEP 3: 10-QUESTION SHARD CHALLENGE */}
        {subPhase === 'QUIZ' && currentQuestion && (
          <section className="w-full max-w-3xl">
            {/* 10-Question & 5-Shard Progress Bar */}
            <div className="mb-5 rounded-2xl border border-[#d4a853]/25 bg-[#11211d]/95 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#e9e1d2]">
                  永續命運碎片累積（答對 1 題 +1 碎片 · 集滿 5 枚解鎖命運預言）
                </span>
                <span className="font-mono-num font-semibold text-[#d4a853]">
                  {shards} / 5 門檻（總共 {questionIndex + 1}/10 題）
                </span>
              </div>
              <div className="mt-3 grid grid-cols-10 gap-1.5">
                {Array.from({ length: 10 }).map((_, idx) => {
                  const isEarned = idx < shards;
                  const isThreshold = idx === 4;
                  return (
                    <div
                      key={idx}
                      className={`relative flex h-7 items-center justify-center rounded-md border text-[10px] font-mono-num transition-colors ${
                        isEarned
                          ? 'border-[#d4a853] bg-[#d4a853]/25 text-[#f7e2a8]'
                          : isThreshold
                          ? 'border-[#d4a853]/60 bg-[#0b1614] text-[#d4a853]/80'
                          : 'border-[#f3eee3]/12 bg-[#0b1614] text-[#7c776b]'
                      }`}
                    >
                      {isEarned ? '✦' : idx + 1}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Question Card */}
            <div className="rounded-2xl border border-[#d4a853]/35 bg-[#122420]/95 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-medium text-[#d4a853]">
                  挑戰第 {questionIndex + 1} 題 / 共 10 題 · SDG {sdgMeta.number} {sdgMeta.titleZh}
                </div>
                <button
                  type="button"
                  disabled={hintUsed || selectedOption !== null}
                  onClick={handleOpenHintMinigame}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    hintUsed || selectedOption !== null
                      ? 'cursor-not-allowed border-[#f3eee3]/10 bg-[#0d1916] text-[#787368]'
                      : 'border-[#d4a853]/70 bg-[#251f10] text-[#f5d88e] hover:border-[#f2d07d] hover:bg-[#312814]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{hintUsed ? '本題提示已使用' : '使用提示（三牌占卜）'}</span>
                </button>
              </div>

              <h2 className="mt-3 font-display text-2xl font-bold leading-snug text-[#f7f2e7]">
                {currentQuestion.question}
              </h2>

              {/* Elimination Notice / Active Prompt */}
              {(isEliminatingOption || eliminateNotice) && (
                <div
                  className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
                    isEliminatingOption
                      ? 'border-[#f2d07d]/70 bg-[#2c220f] text-[#fae3a4]'
                      : 'border-[#d4a853]/30 bg-[#0d1c18] text-[#dfd4bc]'
                  }`}
                >
                  {isEliminatingOption ? (
                    <Scissors className="h-4 w-4 shrink-0 text-[#f2d07d]" />
                  ) : (
                    <Sparkles className="h-4 w-4 shrink-0 text-[#d4a853]" />
                  )}
                  <span>{eliminateNotice}</span>
                </div>
              )}

              <div className="mt-5 space-y-3">
                {currentQuestion.options.map((opt, idx) => {
                  const isAnswered = selectedOption !== null;
                  const isEliminated = eliminatedOptions.includes(idx);
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const isPicked = idx === selectedOption;

                  let styleClass =
                    'border-[#f3eee3]/15 bg-[#172c27] text-[#f3eee3] hover:-translate-y-0.5 hover:border-[#d4a853]/70 hover:bg-[#1e3832]';

                  if (isEliminated) {
                    styleClass =
                      'border-[#f3eee3]/8 bg-[#0e1a17] text-[#6d6a62] opacity-45 line-through cursor-not-allowed';
                  } else if (isEliminatingOption) {
                    styleClass =
                      'border-[#f2d07d]/60 bg-[#232615] text-[#f7f2e7] hover:-translate-y-0.5 hover:border-[#ff866b] hover:bg-[#331f1b]';
                  } else if (isAnswered) {
                    if (isCorrect) {
                      styleClass = 'border-[#6ca664] bg-[#1b3824] text-[#e7f7e5]';
                    } else if (isPicked) {
                      styleClass = 'border-[#d95b5b] bg-[#3b1c1c] text-[#fde8e8]';
                    } else {
                      styleClass = 'border-[#f3eee3]/10 bg-[#12221e] text-[#8d887d] opacity-60';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered || isEliminated}
                      onClick={() => handleOptionClick(idx)}
                      className={`flex min-h-[54px] w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-all duration-150 ${styleClass}`}
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/35 font-mono-num text-xs font-semibold">
                        {idx + 1}
                      </span>
                      <span className="flex-1 text-sm leading-relaxed">{opt}</span>
                      {isEliminatingOption && !isEliminated && (
                        <span className="mt-0.5 shrink-0 text-[11px] font-semibold text-[#f2d07d]">
                          點選刪去
                        </span>
                      )}
                      {isEliminated && (
                        <span className="mt-0.5 shrink-0 text-[11px] text-[#8c867a]">已刪去</span>
                      )}
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#6ca664]" />
                      )}
                      {isAnswered && isPicked && !isCorrect && (
                        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#d95b5b]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Next */}
              {selectedOption !== null && (
                <div className="mt-5 rounded-xl border border-[#d4a853]/30 bg-[#0d1c18] p-4">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    {selectedOption === currentQuestion.correctIndex ? (
                      <span className="text-[#7fd176]">
                        ✓ 回答正確！獲得 +1 個永續命運碎片（目前 {shards} 枚）
                      </span>
                    ) : (
                      <span className="text-[#f08080]">
                        ✕ 很可惜答錯了，本題未獲得碎片
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#d7cfc0]">
                    {currentQuestion.explanation}
                  </p>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#d4a853] px-5 py-2 text-sm font-semibold text-[#111a17] hover:bg-[#e2b969]"
                    >
                      {questionIndex + 1 < 10 ? '下一題' : '結算命運碎片'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 3-Card Tarot vs Fool Shuffle Hint Modal */}
            {hintPhase !== 'CLOSED' && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                role="dialog"
                aria-modal="true"
                aria-label="三牌占卜提示挑戰"
              >
                <div className="w-full max-w-xl rounded-2xl border border-[#d4a853]/55 bg-[#10201c] p-6 text-center shadow-2xl sm:p-7">
                  <div className="text-xs font-semibold tracking-[0.18em] text-[#d4a853]">
                    命運提示占卜 · 尋找守護塔羅牌
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#f7f2e7]">
                    {hintPhase === 'REVEAL' &&
                      `請記住「${selectedCard.nameZh}」的位置（${hintCountdown} 秒後蓋牌）`}
                    {hintPhase === 'SHUFFLE' && '蓋牌洗牌中…請緊盯守護牌動向！'}
                    {hintPhase === 'PICK' && '請選擇一張牌！抽中守護牌即可自選刪去一條選項'}
                    {hintPhase === 'RESULT' &&
                      (pickedHintWon
                        ? `成功尋回「${selectedCard.arcanaNumber} · ${selectedCard.nameZh}」！`
                        : '抽中了「0 · 愚者」！')}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#cfc7b8]">
                    {hintPhase === 'REVEAL' && '三張牌之中有一張是你抽到的守護牌，另兩張則是「0 · 愚者」。'}
                    {hintPhase === 'SHUFFLE' && '牌位正在交錯替換…'}
                    {hintPhase === 'PICK' && '點擊下方三張蓋著的塔羅牌之一揭曉結果。'}
                    {hintPhase === 'RESULT' &&
                      (pickedHintWon
                        ? '神諭回應了你的專注力，你獲得「自選刪去一條選項」的機會！'
                        : '愚者帶來了迷霧考驗，本題將不提供提示。')}
                  </p>

                  {/* 3 Cards Animated Track */}
                  <div className="relative mx-auto mt-7 h-40 w-full max-w-[330px] sm:h-52 sm:max-w-[430px]">
                    {hintCards.map((entry, idx) => {
                      const slotPos = hintPositions[idx] ?? idx;
                      const isSwapping =
                        swappingPair !== null &&
                        (swappingPair[0] === idx || swappingPair[1] === idx);
                      const isChosen = pickedHintIdx === idx;
                      const isTargetReveal = hintPhase === 'RESULT' && entry.isTarget;

                      return (
                        <div
                          key={entry.uid}
                          style={{
                            left: SLOT_LEFT_PCT[slotPos],
                            transform: isSwapping
                              ? 'translateY(-12px) scale(1.04)'
                              : isChosen
                              ? 'translateY(-10px) scale(1.05)'
                              : 'translateY(0) scale(1)',
                            zIndex: isSwapping || isChosen ? 20 : 10,
                          }}
                          className="absolute top-0 w-[30%] transition-all duration-300 ease-in-out"
                        >
                          <TarotCardView
                            card={entry.card}
                            isFlipped={hintCardsFlipped}
                            size="sm"
                            interactive={hintPhase === 'PICK'}
                            onClick={() => handlePickHintCard(idx)}
                            className={`!w-full rounded-[14px] ${
                              isTargetReveal
                                ? 'ring-2 ring-[#f2d07d] shadow-[0_0_24px_rgba(242,208,125,0.45)]'
                                : isChosen && !entry.isTarget
                                ? 'ring-2 ring-[#d95b5b]'
                                : ''
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Result Action */}
                  {hintPhase === 'RESULT' && (
                    <div className="mt-7 flex justify-center">
                      <button
                        type="button"
                        onClick={handleCloseHintResult}
                        className="flex min-h-[46px] items-center gap-2 rounded-xl bg-[#d4a853] px-6 py-2.5 text-sm font-semibold text-[#111a17] shadow-lg hover:bg-[#e2b969]"
                      >
                        {pickedHintWon ? (
                          <>
                            <Scissors className="h-4 w-4" />
                            <span>前往自選刪去一條選項</span>
                          </>
                        ) : (
                          <span>返回題目繼續作答</span>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* STEP 4A: SHARDS >= 5 -> UNLOCK ACHIEVEMENT -> ENTER PROPHECY */}
        {subPhase === 'QUIZ_SUCCESS' && (
          <section className="w-full max-w-xl rounded-2xl border border-[#d4a853]/55 bg-[#122420]/95 p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#d4a853] bg-[#d4a853]/20 text-[#f2d07d]">
              <Award className="h-8 w-8" />
            </div>
            <p className="mt-4 text-xs tracking-[0.2em] text-[#d4a853]">
              成功集齊五個以上永續命運碎片
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#f7f2e7]">
              解鎖成就：命運碎片覺醒者
            </h2>
            {shards === 10 && (
              <p className="mt-2 text-sm font-semibold text-[#f2d07d]">
                ★ 額外解鎖完美成就：十全永續賢者（10/10 全對！）
              </p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-[#d7cfc0]">
              你在「SDG {sdgMeta.number} {sdgMeta.titleZh}」挑戰中凝聚了{' '}
              <span className="font-mono-num font-bold text-[#d4a853]">{shards} / 10</span>{' '}
              枚永續命運碎片，通往 3D 命運預言殿堂的大門已然開啟！
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onUnlockProphecy({
                    card: selectedCard,
                    shards,
                    unlockedAchievementIds: unlockedAchIds,
                  })
                }
                className="flex min-h-[48px] items-center gap-2 rounded-xl bg-[#d4a853] px-7 py-3 text-sm font-semibold text-[#111a17] shadow-lg transition-transform hover:scale-[1.02] hover:bg-[#e2b969]"
              >
                進入命運預言階段
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {/* STEP 4B: SHARDS < 5 -> CHALLENGE FAILED (Flowchart) */}
        {subPhase === 'QUIZ_FAIL' && (
          <section className="w-full max-w-xl rounded-2xl border border-[#d95b5b]/50 bg-[#1e1516]/95 p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#d95b5b]/60 bg-[#d95b5b]/15 text-[#f08080]">
              <XCircle className="h-8 w-8" />
            </div>
            <p className="mt-4 text-xs tracking-[0.2em] text-[#f08080]">
              未達成五個永續命運碎片門檻
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#f7f2e7]">
              挑戰失敗
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#d7cfc0]">
              10 題作答完畢，目前僅凝聚了{' '}
              <span className="font-mono-num font-bold text-[#f08080]">{shards} / 5</span>{' '}
              枚命運碎片，尚不足以喚醒命運預言之門。再試一次強化永續知識吧！
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRetryChallengeOnly}
                className="flex min-h-[48px] items-center gap-2 rounded-xl bg-[#d4a853] px-6 py-3 text-sm font-semibold text-[#111a17] hover:bg-[#e2b969]"
              >
                <RotateCcw className="h-4 w-4" />
                重新挑戰
              </button>
              <button
                type="button"
                onClick={onBackToTitle}
                className="flex min-h-[48px] items-center gap-2 rounded-xl border border-[#f3eee3]/20 px-6 py-3 text-sm font-medium text-[#e9e1d2] hover:bg-[#2b1e1f]"
              >
                <Home className="h-4 w-4" />
                回到主畫面
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
