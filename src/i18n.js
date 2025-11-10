// src/i18n.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { Preferences } from '@capacitor/preferences';

// !!! СИНХРОНИЗИРОВАННЫЙ КЛЮЧ: используйте его в Preferences
const LANGUAGE_KEY = 'appLanguage'; //закоментрировали

// Универсальная функция для смены языка с сохранением -Вставили
export async function setAppLanguage(lng) {
  try {
    await Preferences.set({ key: LANGUAGE_KEY, value: lng });
    await i18n.changeLanguage(lng);
  } catch (e) {
    console.warn('Failed to save language', e);
  }
}

const languageDetector = {
  type: 'languageDetector',
  async: true,
  detect: async (callback) => {
    try {
      // ИСПОЛЬЗУЕМ СИНХРОНИЗИРОВАННЫЙ КЛЮЧ
      const stored = await Preferences.get({ key: LANGUAGE_KEY });
      if (stored?.value) {
        return callback(stored.value);
      }
    } catch (e) {
      console.warn('Lang detect error', e);
    }
    // если язык не найден → используем язык системы
    const systemLang = navigator.language.split('-')[0];
    callback(systemLang || 'en');
  },
  init: () => {},

  cacheUserLanguage: async (lng) => {
    try {
      // ИСПОЛЬЗУЕМ СИНХРОНИЗИРОВАННЫЙ КЛЮЧ
      await Preferences.set({ key: LANGUAGE_KEY, value: lng });
    } catch (e) {
      console.warn('Lang save error', e);
    }
  },
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          ready: 'Ready',
          prep: 'Preparation',
          work: 'Work',
          rest: 'Rest',
          longrest: 'Longrest',
          pause: 'Pause',
          paused: 'Paused',
          finished: 'Finished',
          start: 'Start',
          stop: 'Stop',

          reset: 'Reset',
          lap: 'Lap',
          laps: 'Laps',
          stopwatch: 'Stopwatch',
          resume: 'Resume',
          settings: 'Settings',
          back: 'Back',
          builtin: 'Builtin',
          custom: 'Custom',
          preview: 'Preview',
          cycles: 'Cycles',
          sets: 'Sets',
          sound_settings: 'Sound Settings', // 👈 Добавлен
          language: 'Language', // 👈 Добавлен для использования в SettingsPanel

          sound_kick_drum: 'Power drum',
          sound_boxing_bell: 'Boxing signal',
          sound_power_sound: 'Sound "Power"',
          sound_power_gong_sound: 'Power gоng',
          sound_punch_sound: 'Kick sound',
          sound_steel_gong_sound: 'Steel gong',
          sound_svistok_sound: 'Whistle',
        },
      },
      ru: {
        translation: {
          ready: 'Готов',
          prep: 'Подготовка',
          work: 'Работа',
          rest: 'Отдых',
          longrest: 'Между сетами',
          pause: 'Пауза',
          finished: 'Завершено',
          start: 'Старт',
          stop: 'Стоп',
          pause: 'Пауза',
          paused: 'На паузе',
          reset: 'Сброс',
          lap: 'Круг',
          laps: 'Круги',
          stopwatch: 'Секундомер',
          resume: 'Продолжить',
          settings: 'Настройки',
          back: 'Назад',
          builtin: 'Встроенный',
          custom: 'Пользовательский',
          preview: 'Слушать',
          cycles: 'Циклы',
          sets: 'Сеты',
          sound_settings: 'Настройки звуков', // 👈 Добавлен
          language: 'Язык', // 👈 Добавлен

          // 💡 НОВЫЕ КЛЮЧИ ЗВУКОВ: Используйте формат sound_ВАШ_КЛЮЧ
          sound_prep_default: 'Подготовка (стандарт)',
          sound_work_start_default: 'Старт работы (стандарт)',
          sound_rest_default: 'Отдых (стандарт)',
          sound_longrest_default: 'Между сетами (стандарт)',
          sound_finish_default: 'Завершение (стандарт)',
          sound_tick_default: 'Тиканье (стандарт)',

          sound_kick_drum: 'Мощный ударный барабан',
          sound_boxing_bell: 'Сигнал боксерского гонга',
          sound_power_sound: 'Звук "Power"',
          sound_power_gong_sound: 'Мощный гонг',
          sound_punch_sound: 'Звук удара',
          sound_steel_gong_sound: 'Стальной гонг',
          sound_svistok_sound: 'Свисток',
        },
      },
      ua: {
        translation: {
          ready: 'Готовий',
          prep: 'Підготовка',
          work: 'Робота',
          rest: 'Відпочинок',
          longrest: 'Між сетами',
          pause: 'Пауза',
          finished: 'Завершено',
          start: 'Старт',
          stop: 'Стоп',
          pause: 'Пауза',
          paused: 'На паузi',
          reset: 'Скид',
          lap: 'Коло',
          laps: 'Кола',
          stopwatch: 'Секундомір',
          resume: 'Продовжити',
          settings: 'Налаштування',
          back: 'Назад',
          builtin: 'Вбудований',
          custom: 'Користувальницький',
          preview: 'Cлухати',
          cycles: 'Цикли',
          sets: 'Сети',
          sound_settings: 'Налаштування звуків', // 👈 Добавлен
          language: 'Мова', // 👈 Добавлен

          sound_prep_default: 'Пiдготовка (стандарт)',
          sound_work_start_default: 'Старт работи (стандарт)',
          sound_rest_default: 'Вiдпочинок (стандарт)',
          sound_longrest_default: 'Мiж сетами (стандарт)',
          sound_finish_default: 'Фiнiш (стандарт)',
          sound_tick_default: 'Тiканьэ (стандарт)',

          sound_kick_drum: 'Мiцний барабан',
          sound_boxing_bell: 'Сигнал боксерського гонгу',
          sound_power_sound: 'Звук "Power"',
          sound_power_gong_sound: 'Мiцни гонг',
          sound_punch_sound: 'Звук удару',
          sound_steel_gong_sound: 'Стальний гонг',
          sound_svistok_sound: 'Свисток',
        },
      },
    },
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    // i18n не должен предупреждать о пропущенных ключах, если его нет в файле.
    // Это опциональная настройка:
    // ns: ['translation'],
    // defaultNS: 'translation',
  });

export default i18n;
