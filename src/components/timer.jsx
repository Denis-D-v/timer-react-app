
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Preferences } from '@capacitor/preferences';
import '../i18n';
import SettingsPanel from './SettingsPanel.jsx';
import TimerRunScreen from './TimerRunScreen.jsx'; 

const CONFIG_KEY = 'timerConfig';
const SOUNDS_KEY = 'customSounds';
const BUILTIN_SELECTIONS_KEY = 'builtinSelections';
const ONCE_KEY = 'playOnceKey';

const ALL_BUILTIN_SOUNDS = {
  prep_default: '/sounds/prep.mp3',
  work_start_default: '/sounds/start.mp3',
  rest_default: '/sounds/rest.mp3',
  longrest_default: '/sounds/longrest.mp3',
  finish_default: '/sounds/finish.mp3',
  tick_default: '/sounds/tick.mp3',
  kick_drum: '/sounds/awesome-kick-drum.mp3',
  boxing_bell: '/sounds/boxing-bell.mp3',
  power_gong_sound: '/sounds/power-gong.mp3',
  punch_sound: '/sounds/punch-1.mp3',
  steel_gong_sound: '/sounds/steel-gong.mp3',
  svistok_sound: '/sounds/svistok.mp3',
};

export default function Timer() {
  const { t } = useTranslation();
  const [showSettings, setShowSettings] = useState(false);
  const [isRunningScreen, setIsRunningScreen] = useState(false);

  const [builtinSelections, setBuiltinSelections] = useState({
    prep: 'prep_default',
    start: 'work_start_default',
    rest: 'rest_default',
    longrest: 'longrest_default',
    finish: 'finish_default',
    tick: 'tick_default',
  });

  const [phase, setPhase] = useState('idle');
  const [timeLeft, setTimeLeft] = useState(0);

  const [prep, setPrep] = useState(5);
  const [work, setWork] = useState(5);
  const [rest, setRest] = useState(5);
  const [longrest, setLongrest] = useState(11);
  const [cycles, setCycles] = useState(2);
  const [sets, setSets] = useState(1);

  const [currentCycle, setCurrentCycle] = useState(1);
  const [currentSet, setCurrentSet] = useState(1);

  const [customSounds, setCustomSounds] = useState({
    prep: '',
    start: '',
    rest: '',
    longrest: '',
    finish: '',
    tick: '',
  });


  const audioRefs = useRef({});
  const [playingPreview, setPlayingPreview] = useState(null);

  const getSound = (key) => {
    if (customSounds[key]) return customSounds[key];
    const selectionKey = builtinSelections[key];
    return ALL_BUILTIN_SOUNDS[selectionKey] || '';
  };

  const stopAllPreviews = () => {
    Object.keys(audioRefs.current).forEach((k) => {
      const a = audioRefs.current[k];
      if (a) {
        try {
          a.pause();
          a.currentTime = 0;
          delete audioRefs.current[k];
        } catch {}
      }
    });
    setPlayingPreview(null);
  };

  const togglePreview = (key) => {
    const src = getSound(key);
    if (!src) return;

    if (playingPreview === key) {
      stopAllPreviews();
      return;
    }

    stopAllPreviews();

    try {
      const audio = new Audio(src);
      audioRefs.current[key] = audio;

      audio.play().catch((e) => console.warn('Audio play failed', e));
      setPlayingPreview(key);

      audio.onended = () => {
        setPlayingPreview(null);
        delete audioRefs.current[key];
      };
    } catch (e) {
      console.warn('Preview play error', e);
    }
  };
  
  const playOnce = (key) => {
    const src = getSound(key); 
    if (!src) return;
    
    stopAllPreviews(); 

    try {
      const audio = new Audio(src);
      
      audioRefs.current[ONCE_KEY] = audio;

      audio.play().catch(() => {});
      
      audio.onended = () => {
        if (audioRefs.current[ONCE_KEY] === audio) {
            delete audioRefs.current[ONCE_KEY];
        }
      };
      
    } catch (e) {
      console.warn('Play once error', e);
    }
  };

  const handleUpload = (file, key) => {
    if (!file) return;

    const oldUrl = customSounds[key];
    if (oldUrl && oldUrl.startsWith('blob:')) {
      URL.revokeObjectURL(oldUrl);
    }

    const newUrl = URL.createObjectURL(file);
    setCustomSounds((prevSounds) => ({ ...prevSounds, [key]: newUrl }));
  };


  useEffect(() => {
    return () => {
      stopAllPreviews();
      Object.values(customSounds).forEach((url) => {
        if (url && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [customSounds]);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const configRes = await Preferences.get({ key: CONFIG_KEY });
        if (configRes.value) {
          const config = JSON.parse(configRes.value);
          setPrep(config.prep || 5);
          setWork(config.work || 5);
          setRest(config.rest || 5);
          setLongrest(config.longrest || 11);
          setCycles(config.cycles || 2);
          setSets(config.sets || 3);
        }
        const selectionRes = await Preferences.get({
          key: BUILTIN_SELECTIONS_KEY,
        });
        if (selectionRes.value) {
          setBuiltinSelections(JSON.parse(selectionRes.value));
        }

        const soundsRes = await Preferences.get({ key: SOUNDS_KEY });
        if (soundsRes.value) {
          setCustomSounds(JSON.parse(soundsRes.value));
        }
      } catch (e) {
        console.error('Failed to load timer config/sounds', e);
      }
    };
    loadConfig();
  }, []);

  
  useEffect(() => {
    const saveConfig = async () => {
      const config = { prep, work, rest, longrest, cycles, sets };
      await Preferences.set({ key: CONFIG_KEY, value: JSON.stringify(config) });
    };

    const handler = setTimeout(saveConfig, 500);

    return () => clearTimeout(handler);
  }, [prep, work, rest, longrest, cycles, sets]);

  useEffect(() => {
    const saveSelections = async () => {
      await Preferences.set({
        key: BUILTIN_SELECTIONS_KEY,
        value: JSON.stringify(builtinSelections),
      });
    };
    const handler = setTimeout(saveSelections, 500);
    return () => clearTimeout(handler);
  }, [builtinSelections]);

  useEffect(() => {
    const saveSounds = async () => {
      await Preferences.set({
        key: SOUNDS_KEY,
        value: JSON.stringify(customSounds),
      });
    };
    saveSounds();
  }, [customSounds]);


  const startTimer = () => {
    setCurrentCycle(1);
    setCurrentSet(1);
    setPhase('prep');
    setTimeLeft(prep);
    playOnce('prep');
    setIsRunningScreen(true);
  };

  const pauseTimer = () => {
    setPhase('paused');
    stopAllPreviews(); 
  };

  const resumeTimer = () => {
    if (phase === 'paused') {
      let resumeSoundKey = '';
      if (
        phase === 'work' ||
        phase === 'longrest' ||
        (phase === 'paused' &&
          (timeLeft === work || timeLeft === longrest || timeLeft === prep))
      ) {
        resumeSoundKey = 'start';
      } else if (phase === 'rest') {
        resumeSoundKey = 'rest';
      }
      if (resumeSoundKey) playOnce(resumeSoundKey);
    }
    setPhase((prevPhase) => {
        if (prevPhase === 'paused' && prevPhase !== 'rest' && prevPhase !== 'longrest') {
            return 'work';
        }
        
        return 'work'; 
    });
  };

  const stopTimer = () => {
    setPhase('idle');
    setTimeLeft(0);
    setCurrentCycle(1);
    setCurrentSet(1);
    setIsRunningScreen(false);
    stopAllPreviews(); 
  };

  // Timer run effect
  useEffect(() => {
    if (phase === 'idle' || phase === 'paused' || phase === 'finished') return;

    if (timeLeft <= 0) {
      let nextPhase = '';
      let nextTime = 0;
      let nextSound = '';
      let nextCycle = currentCycle;
      let nextSet = currentSet;

      if (phase === 'prep') {
        nextPhase = 'work';
        nextTime = work;
        nextSound = 'start';
      } else if (phase === 'work') {
        if (currentCycle < cycles) {
          nextCycle = currentCycle + 1;
          nextPhase = 'rest';
          nextTime = rest;
          nextSound = 'rest';
        } else if (currentSet < sets) {
          nextSet = currentSet + 1;
          nextCycle = 1;
          nextPhase = 'longrest';
          nextTime = longrest;
          nextSound = 'longrest';
        } else {
          nextPhase = 'finished';
          nextSound = 'finish';
        }
      } else if (phase === 'rest') {
        nextPhase = 'work';
        nextTime = work;
        nextSound = 'start';
      } else if (phase === 'longrest') {
        nextPhase = 'work';
        nextTime = work;
        nextSound = 'start';
      }

      setPhase(nextPhase);
      setTimeLeft(nextTime);
      setCurrentCycle(nextCycle);
      setCurrentSet(nextSet);
      if (nextSound) playOnce(nextSound);

      return;
    }

    const id = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (phase === 'work' && prev === 3) {
          playOnce('tick');
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [
    phase,
    timeLeft,
    prep,
    work,
    rest,
    longrest,
    cycles,
    sets,
    currentCycle,
    currentSet,
  ]);


  const goPrev = () => {
    if (phase === 'idle' || phase === 'paused' || phase === 'finished') {
      stopAllPreviews();
      setPhase('prep');
      setTimeLeft(prep);
      playOnce('prep');
      return;
    }

    let prevPhase = '';
    let prevTime = 0;
    let prevCycle = currentCycle;
    let prevSet = currentSet;
    let prevSound = '';

    if (phase === 'prep') {
      stopTimer();
      return;
    } else if (phase === 'work') {
      if (currentCycle > 1) {
        prevPhase = 'rest';
        prevTime = rest;
        prevCycle = currentCycle - 1;
        prevSound = 'rest';
      } else if (currentSet > 1) {
        prevPhase = 'longrest';
        prevTime = longrest;
        prevSet = currentSet - 1;
        prevCycle = cycles;
        prevSound = 'longrest';
      } else {
        prevPhase = 'prep';
        prevTime = prep;
        prevSound = 'prep';
      }
    } else if (phase === 'rest') {
      prevPhase = 'work';
      prevTime = work;
      prevSound = 'start';
    } else if (phase === 'longrest') {
      prevPhase = 'work';
      prevTime = work;
      prevCycle = cycles;
      prevSound = 'start';
    }

    if (prevPhase) {
      setPhase(prevPhase);
      setTimeLeft(prevTime);
      setCurrentCycle(prevCycle);
      setCurrentSet(prevSet);
      if (prevSound) playOnce(prevSound);
    }
  };

  const goNext = () => {
    if (phase === 'idle' || phase === 'paused' || phase === 'finished') {
      stopAllPreviews();
      setPhase('prep');
      setTimeLeft(prep);
      playOnce('prep');
      return;
    }

    let nextPhase = '';
    let nextTime = 0;
    let nextCycle = currentCycle;
    let nextSet = currentSet;
    let nextSound = '';

    if (phase === 'prep') {
      nextPhase = 'work';
      nextTime = work;
      nextSound = 'start';
    } else if (phase === 'work') {
      if (currentCycle < cycles) {
        nextCycle = currentCycle + 1;
        nextPhase = 'rest';
        nextTime = rest;
        nextSound = 'rest';
      } else if (currentSet < sets) {
        nextSet = currentSet + 1;
        nextCycle = 1; 
        nextPhase = 'longrest';
        nextTime = longrest;
        nextSound = 'longrest';
      } else {
        nextPhase = 'finished';
        nextSound = 'finish';
      }
    } else if (phase === 'rest') {
      nextPhase = 'work';
      nextTime = work;
      nextSound = 'start';
    } else if (phase === 'longrest') {
      nextPhase = 'work';
      nextTime = work;
      nextSound = 'start';
    }

    setPhase(nextPhase);
    setTimeLeft(nextTime);
    setCurrentCycle(nextCycle);
    setCurrentSet(nextSet);
    if (nextSound) playOnce(nextSound);
  };


  const handleWheel = (e) => {
    if (e.target.type === 'number') {
      e.preventDefault();
    }
  };

  const formatSS = (s) => {
    const total = Math.max(0, Math.ceil(Number(s) || 0));
    const ss = String(total).toString().padStart(2, '0');
    return ss;
  };


  const glow = {
    prep: 'rgba(99,102,241,0.8)',
    work: 'rgba(59,130,246,0.8)',
    rest: 'rgba(234,179,8,0.8)',
    longrest: 'rgba(34,197,94,0.8)',
  };

  const phaseTextColorClass = {
    prep: 'text-indigo-400',
    work: 'text-blue-400',
    rest: 'text-yellow-400',
    longrest: 'text-green-400',
    idle: 'text-cyan-500',
    paused: 'text-orange-400',
    finished: 'text-cyan-500',
  };

  const isActiveRow = (key) =>
    key === 'longrest' ? phase === 'longrest' : phase === key;

  const cardWidthClass = 'mx-auto w-full max-w-xl';

  return (
    <div className="min-h-screen flex items-start justify-center bg-slate-900 p-2 font-sans">
      {isRunningScreen ? (
        <TimerRunScreen
          phase={phase}
          timeLeft={timeLeft}
          formatSS={formatSS}
          t={t}
          phaseTextColorClass={phaseTextColorClass}
          glow={glow}
          
          stopTimer={stopTimer}
          pauseTimer={pauseTimer}
          resumeTimer={resumeTimer}
          currentCycle={currentCycle}
          cycles={cycles}
          currentSet={currentSet}
          sets={sets}
          goPrev={goPrev}
          goNext={goNext}
          prep={prep}
          work={work}
          rest={rest}
          longrest={longrest}
        />
      ) : (
        <div className="w-full max-w-4xl ">
          <div className="bg-slate-800 rounded-2xl shadow-lg">
            <div className="w-full flex items-center justify-between mb-0 p-4 relative">
              <div className="w-1/3 flex justify-start"></div>

              <div
                className="text-cyan-500 font-stretch-semi-condensed text-3xl italic 
                    absolute inset-x-0 text-center"
              >
                TIMER
              </div>

              <div className="w-1/3 flex justify-end">
                {!showSettings && (
                  <button
                    onClick={() => {
                      setShowSettings(true);
                    }}
                    className="h-12 w-12 text-3xl rounded-lg flex items-center justify-center 
                         text-slate-300 hover:text-cyan-400 transition duration-200 
                         drop-shadow-[0_0_5px_transparent] hover:drop-shadow-[0_0_10px_rgba(34,211,238,0.4)]"
                    aria-label="Settings"
                  >
                    <span className="text-3xl font-black mb-2 leading-none">
                      ...
                    </span>
                  </button>
                )}
              </div>
            </div>

            {showSettings ? (
              <SettingsPanel
                showSettings={showSettings}
                setShowSettings={setShowSettings}
                customSounds={customSounds}
                setCustomSounds={setCustomSounds}
                handleUpload={handleUpload}
                togglePreview={togglePreview}
                playingPreview={playingPreview}
                allBuiltinSounds={ALL_BUILTIN_SOUNDS}
                builtinSelections={builtinSelections}
                setBuiltinSelections={setBuiltinSelections}
                stopAllPreviews={stopAllPreviews}
              />
            ) : (
              <div className="flex flex-col">
                <div className="pt-2 px-6 pb-6">
                  <div className="relative mb-4">
                    <div className="text-center mb-2 relative z-50">
                      <div className="text-white font-semibold text-lg">
                        {t('ready')}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center mb-4 relative z-10">
            
                  </div>

                  <div className={cardWidthClass}>
                    <div className="flex flex-col gap-3 mb-3">
                      {[
                        {
                          key: 'prep',
                          label: t('prep'),
                          value: prep,
                          setter: setPrep,
                        },
                        {
                          key: 'work',
                          label: t('work'),
                          value: work,
                          setter: setWork,
                        },
                        {
                          key: 'rest',
                          label: t('rest'),
                          value: rest,
                          setter: setRest,
                        },
                        {
                          key: 'cycles',
                          label: t('cycles'),
                          value: cycles,
                          setter: setCycles,
                        },
                        {
                          key: 'sets',
                          label: t('sets'),
                          value: sets,
                          setter: setSets,
                        },
                        {
                          key: 'longrest',
                          label: t('longrest'),
                          value: longrest,
                          setter: setLongrest,
                        },
                      ].map((row, i) => {
                        const active = isActiveRow(row.key);
                        return (
                          <div key={row.key} className="flex justify-center">
                            <div
                              // Увеличение py-3 для высоты, text-xl для читаемости на мобильном
                              className="bg-slate-700 rounded-lg px-4 py-3 w-full flex items-center justify-between" 
                              style={
                                active
                                  ? {
                                      boxShadow: `0 8px 30px ${
                                        glow[row.key] ||
                                        'rgba(255,255,255,0.04)'
                                      }`,
                                    }
                                  : {}
                              }
                            >
                              <div className="text-white font-sans whitespace-nowrap text-xl">
                                {`${i + 1}.${row.label}:`}
                              </div>
                              <input
                                type="number"
                                className="w-16 text-center bg-slate-600 text-white rounded px-2 py-1 flex-shrink-0 text-xl" // text-xl для цифр
                              value={String(row.value)} 
                              onChange={(e) => {
                                  const rawValue = e.target.value;
                                  const newValue = Math.max(
                                    0,
                                    Number(rawValue) || (rawValue === '' ? '' : 0) 
                                  );
                                  row.setter(newValue);
                                }}
                                onWheel={handleWheel}
                                disabled={phase !== 'idle'}
                                aria-label={`${row.label} value`}
                                onFocus={(e)=> e.target.select()}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Buttons */}
                    <div className="mb-3">
                      {phase === 'idle' || phase === 'finished' ? (
                        <button
                          onClick={startTimer}
                          className="w-full p-2 rounded-xl text-xl font-mono bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 text-white"
                        >
                          {t('start')}
                        </button>
                      ) : (
                        <div className="flex gap-3">
                          <button
                            onClick={phase !== 'paused' ? pauseTimer : resumeTimer}
                            className={`flex-1 p-4 rounded-lg font-bold ${
                                phase !== 'paused' 
                                  ? 'bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-500 text-white' 
                                  : 'bg-gradient-to-br from-emerald-500 via-green-600 to-lime-500 text-white'
                            }`}
                          >
                            {phase !== 'paused' ? t('pause') : t('resume')}
                          </button>
                          <button
                            onClick={stopTimer}
                            className="flex-1 p-4 rounded-lg bg-gradient-to-br from-indigo-900 via-blue-800 to-sky-600 text-white font-bold"
                          >
                            {t('stop')}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className={`${cardWidthClass} mx-auto`}>
                    <div
                      className="w-full flex items-center justify-between bg-gradient-to-br 
                    from-purple-700 via-indigo-600 to-blue-700 rounded-2xl px-3 py-2.5 text-white font-semibold shadow-md" 
                    > 
                      <button
                        onClick={goPrev}
                        className="bg-slate-600 hover:bg-slate-500 px-2 py-1.5 rounded-lg text-base transition flex-shrink-0"
                      >
                        |&lt;
                      </button>
                      <div className="flex items-center whitespace-nowrap overflow-hidden flex-1 justify-center min-w-0">
                        <div className="flex items-center justify-center gap-x-2 sm:gap-x-2 text-base sm:text-2xl md:text-2xl 
                       tracking-tight"> 
                          
                          <div className="flex items-baseline">
                            {t('cycles')}:{' '}
                            <span className="text-cyan-400 text-xl sm:text-2xl md:text-3xl ml-1 leading-none">
                              {currentCycle}/{cycles}
                            </span>
                          </div>
                          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-cyan-400 flex-shrink-0" />
                          <div className="flex items-baseline">
                            {t('sets')}:{' '}
                            <span className="text-cyan-400 text-xl sm:text-2xl md:text-3xl ml-1 leading-none">
                              {currentSet}/{sets}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={goNext}
                        className="bg-slate-600 hover:bg-slate-500 px-1.5 py-1.5 rounded-lg text-base transition flex-shrink-0"
                      >
                        &gt;|
                      </button>
                    </div>   
                  </div>             
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}