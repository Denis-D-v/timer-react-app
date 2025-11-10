

import React from 'react';
import '../i18n';

export default function TimerRunScreen({
  phase,
  timeLeft,
  formatSS,
  t,
  phaseTextColorClass,
  stopTimer,
  pauseTimer,
  resumeTimer,
  currentCycle,
  cycles,
  currentSet,
  sets,
  goPrev,
  goNext,
  prep,
  work,
  rest,
  longrest,
  glow,
}) {
  const isPaused = phase === 'paused';
  const isFinished = phase === 'finished';
  const isIdle = phase === 'idle';

  const cardWidthClass = 'mx-auto w-full max-w-xl';

  
  const phaseConfig = [
    { key: 'prep', label: t('prep'), value: prep, color: 'text-indigo-400' },
    { key: 'work', label: t('work'), value: work, color: 'text-blue-400' },
    { key: 'rest', label: t('rest'), value: rest, color: 'text-yellow-400' },
    { key: 'cycles', label: t('cycles'), value: cycles, color: 'text-cyan-400' },
    { key: 'sets', label: t('sets'), value: sets, color: 'text-cyan-400' },
    { key: 'longrest', label: t('longrest'), value: longrest, color: 'text-green-400' },
  ];

  const isActivePhase = (key) =>
    key === 'longrest' ? phase === 'longrest' : phase === key;

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-900 text-white p-2 sm:p-6 select-none">
      <div
        className={`w-full ${cardWidthClass} flex flex-col items-center justify-start`}
      >
        <div className="text-cyan-500 font-stretch-semi-condensed text-3xl italic font-bold mb-0 sm:mb-2 mt-0">
          TIMER
        </div>

        <div className="flex flex-col w-full flex-grow">
         
          <div className="flex flex-col items-center w-full flex-shrink-0 py-2">
            
            <div className="text-lg sm:text-2xl font-semibold text-slate-300 mb-0">
              {isFinished ? t('finished') : `${t(phase)}`}
            </div>

            <div
              className={`relative w-full flex items-center justify-center transition-all duration-500 ${
                phaseTextColorClass[phase] || 'text-cyan-500'
              }`}
              style={{
                height: '30vh',
                minHeight: '180px',
                maxHeight: '350px',
              }}
            >
              <span
                className="
                  inline-block leading-none font-stretch-expanded select-none text-center
                  text-[7rem] sm:text-[9rem] md:text-[12rem] lg:text-[14rem] xl:text-[15rem]
                  scale-y-[2.3] scale-x-[1.2] lg:scale-y-[1.1] lg:scale-x-[0.8]
                  transform-gpu text-center whitespace-nowrap font-sans
                "
                style={{
                  transformOrigin: 'center center',
                  lineHeight: 1,
                }}
              >
                {isIdle ? '00' : formatSS(timeLeft)}
              </span>
            </div>
          </div>

        
          <div className="flex flex-col items-center w-full flex-shrink-0 ">
           
            <div className="w-full flex-shrink-0 mb-2"> 
              <div className="w-full max-w-md sm:max-w-lg md:max-w-xl mx-auto flex flex-col gap-2 px-2 sm:px-4">
                {phaseConfig.map((item) => {
                  const active = isActivePhase(item.key);
                  return (
                    <div
                      key={item.key}
                      className={`w-full flex justify-between items-center py-2 px-4 sm:py-3 sm:px-2 rounded-lg transition duration-200 bg-slate-700 
                        font-sans text-lg sm:text-lg ${
                          active
                          ? 'bg-slate-700/80 text-white' 
                          : 'bg-slate-700 text-slate-300' 
                      }`}
                      style={
                        active
                          ? {
                              boxShadow: `0 8px 20px ${glow[item.key] || 'rgba(255,255,255,0.04)'}`,
                              transform: 'scale(1.02)',
                              border: `1px solid ${glow[item.key]}`
                            }
                          : {}
                      }
                    >
                      <span className="capitalize">{item.label}:</span>
                      <span
                        className={`font-mono font-bold ${
                          active ? 'text-white' : item.color
                        }`}
                      >
                        {formatSS(item.value)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

           <div className="w-full flex flex-col items-center gap-2 mb-4">
           <div className="w-full max-w-md sm:max-w-lg md:max-w-xl mx-auto px-2 sm:px-4">
                <div className="w-full flex items-center justify-between bg-gradient-to-br from-purple-700 via-indigo-600 to-blue-700 
                  rounded-2xl px-3 py-2.5 text-white font-sans font-semibold shadow-md transition-all duration-300"> {/* py-2.5 для высоты, px-2 для отступов */}
                  <button
                    onClick={goPrev}
                    className="bg-slate-600 hover:bg-slate-500 px-1.5 py-1.5 rounded-lg text-base transition flex-shrink-0"
                    aria-label="Previous Phase"
                  >
                    |&lt;
                  </button>
                  <div className="flex items-center whitespace-nowrap overflow-hidden flex-1 justify-center min-w-0">
                    <div className="flex items-center justify-center gap-x-2 sm:gap-x-2 text-base sm:text-2xl md:text-2xl  tracking-tight">
                  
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
                    aria-label="Next Phase"
                  >
                    &gt;|
                  </button>
                </div>
              </div>

           
              <div className="w-full max-w-md sm:max-w-lg md:max-w-xl mx-auto flex gap-3 sm:gap-4 px-2 sm:px-4">
                {!isPaused ? (
                  <button
                    onClick={pauseTimer}
                    className="flex-1 px-3.5 py-2.5  rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-500 
                    text-white font-mono text-lg sm:text-xl shadow-md transition-transform hover:scale-[1.03]"
                  >
                    {t('pause')}
                  </button>
                ) : (
                  <button
                    onClick={resumeTimer}
                    className="flex-1 px-3.5 py-2.5 rounded-2xl bg-gradient-to-br from-emerald-500 via-green-600 to-lime-500 
                    text-white font-mono text-lg sm:text-xl shadow-md transition-transform hover:scale-[1.03]"
                  >
                    {t('resume')}
                  </button>
                )}
                <button
                  onClick={stopTimer}
                  className="flex-1 px-3.5 py-2.5 rounded-2xl bg-gradient-to-br from-indigo-900 via-blue-800 to-sky-600 
                  text-white font-mono text-lg sm:text-xl shadow-md transition-transform hover:scale-[1.03]"
                >
                  {t('stop')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
