import { useCallback, useEffect, useRef, useState } from 'react';
import { INITIAL_MESSAGES } from './data/content';
import { TRANSLATIONS } from './data/i18n';
import { audioEngine } from './utils/audioEngine';
import { fetchCelebrationMessages } from './services/celebrationMessages';
import HeaderBar from './components/HeaderBar';
import StageDots from './components/StageDots';
import FloatingEmojis from './components/FloatingEmojis';
import ThreeScene from './components/ThreeScene';
import IntroStage from './components/IntroStage';
import LetterStage from './components/LetterStage';
import GalleryStage from './components/GalleryStage';
import RoyalTarotStage from './components/RoyalTarotStage';
import CakeStage from './components/CakeStage';

export default function App() {
  const threeRef = useRef(null);
  const floatIdRef = useRef(0);
  const floatTimersRef = useRef([]);

  const [lang, setLang] = useState('fr');
  const [stage, setStage] = useState(0);
  const [unlocking, setUnlocking] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [volume, setVolume] = useState(0.6);

  const [sealBroken, setSealBroken] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);

  const [cakeDone, setCakeDone] = useState(false);
  const [finaleVisible, setFinaleVisible] = useState(false);
  const [kisses, setKisses] = useState(0);
  const [floatingEmojis, setFloatingEmojis] = useState([]);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.stage = String(stage);
    audioEngine.setStage(stage);
  }, [stage]);

  useEffect(() => {
    let active = true;
    fetchCelebrationMessages()
      .then((savedMessages) => {
        if (!active || savedMessages.length === 0) return;
        setMessages([...INITIAL_MESSAGES, ...savedMessages]);
      })
      .catch(() => {
        // Keep initial curated tributes visible if offline or unreachable
      });

    return () => {
      active = false;
      floatTimersRef.current.forEach((id) => clearTimeout(id));
      audioEngine.setMusic(false);
    };
  }, []);

  const spawnEmoji = useCallback((x, y, emoji) => {
    const id = ++floatIdRef.current;
    setFloatingEmojis((prev) => [...prev, { id, x, y, emoji }]);
    const timer = setTimeout(() => {
      setFloatingEmojis((prev) => prev.filter((item) => item.id !== id));
    }, 2400);
    floatTimersRef.current.push(timer);
  }, []);

  const handleToggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    audioEngine.setMusic(next);
  };

  const handleVolumeChange = (nextVol) => {
    setVolume(nextVol);
    audioEngine.setVolume(nextVol);
  };

  const goToStage = useCallback((nextStage) => {
    setUnlocking(false);
    if (nextStage === 4) {
      setCakeDone(false);
      setFinaleVisible(false);
    }
    setStage(nextStage);
  }, []);

  const handleDotSelect = (nextStage) => {
    audioEngine.ensureContext();
    goToStage(nextStage);
  };

  const handleEnterUnlock = useCallback(() => {
    audioEngine.ensureContext();
    setUnlocking(true);
    if (!musicOn) {
      setMusicOn(true);
      audioEngine.setMusic(true);
    }
    threeRef.current?.triggerUnlock();
  }, [musicOn]);

  const handleUnlockComplete = useCallback(() => {
    goToStage(1);
  }, [goToStage]);

  const handleBreakSeal = () => {
    audioEngine.playSealBreak();
    setSealBroken(true);
  };

  const handleWordChime = () => {
    audioEngine.ensureContext();
    audioEngine.chime(1);
  };

  const handlePageTurn = useCallback((direction) => {
    audioEngine.playPageTurn(direction);
    threeRef.current?.pulseChapter();
  }, []);

  const handleContinueStage = (nextStage) => {
    audioEngine.ensureContext();
    audioEngine.chime();
    goToStage(nextStage);
  };

  const handleGalleryCardFocus = useCallback(() => {
    audioEngine.playMaskHover();
  }, []);

  const handleAddMessage = (newMessage) => {
    setMessages((prev) => [...prev, newMessage]);
  };

  const handleRevealTarotCard = useCallback((index) => {
    audioEngine.ensureContext();
    audioEngine.chime(index);
    threeRef.current?.pulseChapter();
  }, []);

  const handleBlowTriggered = useCallback(() => {
    setCakeDone(true);
    audioEngine.ensureContext();
    threeRef.current?.blowOutCandles(() => {
      setFinaleVisible(true);
    });
  }, []);

  const handleRelight = useCallback(() => {
    setCakeDone(false);
    setFinaleVisible(false);
    threeRef.current?.resetCake();
  }, []);

  const handleKiss = (x, y) => {
    audioEngine.ensureContext();
    const nextKisses = kisses + 1;
    setKisses(nextKisses);
    audioEngine.chime(nextKisses);
    const icons = ['💋', '❤', '✨'];
    for (let i = 0; i < 5; i++) {
      const timer = setTimeout(() => {
        spawnEmoji(x + (Math.random() - 0.5) * 120, y, icons[i % 3]);
      }, i * 90);
      floatTimersRef.current.push(timer);
    }
  };

  const handleMicLevel = useCallback((level) => {
    threeRef.current?.setMicLevel(level);
  }, []);

  return (
    <>
      <ThreeScene
        ref={threeRef}
        stage={stage}
        sealBroken={sealBroken}
        onMaskClick={handleEnterUnlock}
        onUnlockComplete={handleUnlockComplete}
      />

      <HeaderBar
        lang={lang}
        onLangChange={setLang}
        musicOn={musicOn}
        onToggleMusic={handleToggleMusic}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        t={t}
      />

      <StageDots stage={stage} onSelectStage={handleDotSelect} />

      <IntroStage
        isActive={stage === 0}
        isUnlocking={unlocking}
        onEnter={handleEnterUnlock}
        t={t}
      />

      <LetterStage
        lang={lang}
        isActive={stage === 1}
        sealBroken={sealBroken}
        onBreakSeal={handleBreakSeal}
        onPageTurn={handlePageTurn}
        onWordChime={handleWordChime}
        onContinue={() => handleContinueStage(2)}
        t={t}
      />

      <GalleryStage
        lang={lang}
        isActive={stage === 2}
        messages={messages}
        onFocusCard={handleGalleryCardFocus}
        onAddMessage={handleAddMessage}
        onContinue={() => handleContinueStage(3)}
        t={t}
      />

      <RoyalTarotStage
        lang={lang}
        isActive={stage === 3}
        onRevealCard={handleRevealTarotCard}
        onContinue={() => handleContinueStage(4)}
        t={t}
      />

      <CakeStage
        lang={lang}
        isActive={stage === 4}
        cakeDone={cakeDone}
        finaleVisible={finaleVisible}
        onBlowTriggered={handleBlowTriggered}
        onRelight={handleRelight}
        onMicLevel={handleMicLevel}
        t={t}
      />

      <FloatingEmojis items={floatingEmojis} />
    </>
  );
}
