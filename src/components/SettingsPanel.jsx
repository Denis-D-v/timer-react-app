
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { setAppLanguage } from '../i18n';

export default function SettingsPanel({
  showSettings,
  setShowSettings,
  customSounds,
  setCustomSounds,
  handleUpload,
  togglePreview,
  playingPreview,
  allBuiltinSounds,
  builtinSelections,
  setBuiltinSelections,
}) {
  const { t, i18n } = useTranslation();
  const glowLanguage = 'rgba(34,211,238,0.6)';
  const glowFile = 'rgba(99,102,241,0.5)';

  if (!showSettings) return null;

  const phases = [
    { key: 'prep', label: t('prep') },
    { key: 'start', label: t('work') },
    { key: 'rest', label: t('rest') },
    { key: 'longrest', label: t('longrest') },
    { key: 'finish', label: t('finished') },
    { key: 'tick', label: t('tick') },
  ];

  const [modes, setModes] = useState(
    phases.reduce((acc, p) => ({ ...acc, [p.key]: 'builtin' }), {})
  );

  return (
    <div className="bg-slate-800 rounded-2xl p-6 shadow-lg">
     
      <div className="flex items-center justify-between mb-4 mt-1">
        <button
          onClick={() => setShowSettings(false)}
          className="bg-slate-700 text-white px-3 py-2 rounded hover:bg-slate-600 transition-colors"
        >
          ⬅ {t('back')}
        </button>
        <div className="text-white font-bold">{t('settings')}</div>
        <div style={{ width: 60 }} />
      </div>

      <div className="flex items-center gap-3 mb-6 border-b border-slate-700 pb-4">
        <div className="w-36 text-white font-medium">{t('language')}:</div>
        <select
          value={i18n.language}
          onChange={(e) => setAppLanguage(e.target.value)}
          className="bg-slate-700 text-white px-3 py-2 rounded w-36 focus:ring-2 focus:ring-green-400"
          style={{
            boxShadow: `0 0 10px ${glowLanguage}`,
          }}
        >
          <option value="en">English</option>
          <option value="ru">Русский</option>
          <option value="ua">Українська</option>
        </select>
      </div>

     
      <h3 className="text-xl text-white font-semibold mb-3 pt-2">
        {t('sound_settings')}
      </h3>

      <div className="flex flex-col gap-3">
        {phases.map((item) => {
          const phaseKey = item.key;
          const isCustom = modes[phaseKey] === 'custom';

          return (
            <div
              key={phaseKey}
              className="flex flex-wrap items-center gap-3 bg-slate-700 rounded p-3 w-full"
            >
              <div className="w-36 text-white">{item.label}</div>

           
              <select
                value={modes[phaseKey]}
                onChange={(e) =>
                  setModes((prev) => ({ ...prev, [phaseKey]: e.target.value }))
                }
                className="bg-slate-800 text-white px-2 py-1 rounded w-36 focus:ring-2 focus:ring-slate-400"
              >
                <option value="builtin">{t('builtin')}</option>
                <option value="custom">{t('custom')}</option>
              </select>

           
              {!isCustom && (
                <select
                  value={builtinSelections[phaseKey] || ''}
                  onChange={(e) =>
                    setBuiltinSelections((prev) => ({
                      ...prev,
                      [phaseKey]: e.target.value,
                    }))
                  }
                  className="bg-slate-800 text-white px-2 py-1 rounded w-36 focus:ring-2 focus:ring-slate-400"
                >
                  {Object.entries(allBuiltinSounds).map(([key]) => (
                    <option key={key} value={key}>
                      {key}
                    </option>
                  ))}
                </select>
              )}

              {isCustom && (
                <label className={`px-3 py-1 rounded text-sm text-white flex items-center gap-2 cursor-pointer bg-indigo-600 hover:bg-indigo-500 transition-colors
                  ${
                              customSounds[item.key]
                                ? 'bg-indigo-600 hover:bg-indigo-500'
                                : 'bg-slate-800 hover:bg-slate-700'
                            } transition-colors`}
                style={{ boxShadow: `0 0 8px ${glowFile}` }}
                >
                  <input
                    type="file"
                    accept="audio/mpeg, audio/wav, audio/ogg"
                    className="hidden"
                    onChange={(e) =>
                      handleUpload(e.target.files?.[0], phaseKey)
                    }
                  />
                  {customSounds[phaseKey] ? 'Файл выбран' : 'Файл'}
                </label>
              )}

              <div className="ml-auto">
                <button
                  onClick={() => togglePreview(phaseKey)}
                  className={`bg-slate-600 px-3 py-1 rounded text-sm w-24 justify-center transition-all duration-300 ${
                    playingPreview === phaseKey
                    ? 'text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.6)]'
                    : 'text-yellow-300 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)] hover:drop-shadow-[0_0_12px_rgba(250,204,21,0.8)]'
                }`}
                >
                  {playingPreview === phaseKey ? t('stop') : t('preview')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

