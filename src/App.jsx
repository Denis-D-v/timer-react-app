
import React, { useEffect, useState } from 'react';
import Timer from './components/timer.jsx';
import i18n from './i18n';

export default function App() {
  const [lang, setLang] = useState(i18n.language);

  useEffect(() => {
    const handleLangChange = (lng) => setLang(lng);
    i18n.on('languageChanged', handleLangChange);
    return () => i18n.off('languageChanged', handleLangChange);
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 flex justify-center p-4 sm:p-6 lg:p-12">
      <main className="w-full max-w-2xl flex flex-col item-center gap-6">
        <section className="w-full flex justify-center">
          <div className="w-full max-w-md">
           
            <Timer initial={10} />
          </div>
        </section>
      </main>
    </div>
  );
}
