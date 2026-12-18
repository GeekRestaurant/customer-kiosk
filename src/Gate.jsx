import { useState } from 'react';
import App from './App.jsx';
import './Gate.css';

const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'fil', label: 'Filipino' },
  { id: 'ceb', label: 'Cebuano' },
  { id: 'zh', label: '中文' },
];

const TEXT = {
  en: {
    tagline: 'Savor every little temptation.',
    start: 'Start your order',
    chooseLanguage: 'Choose your language',
    howDine: 'Dine in or take out?',
    dineIn: 'Dine in',
    dineInNote: 'Eat here at the restaurant',
    takeOut: 'Take out',
    takeOutNote: 'Take your order to go',
    back: 'Back',
    startOver: 'Start over',
  },
  fil: {
    tagline: 'Tikman ang bawat munting tukso.',
    start: 'Simulan ang order',
    chooseLanguage: 'Piliin ang wika',
    howDine: 'Kakain dito o take out?',
    dineIn: 'Kakain dito',
    dineInNote: 'Dito kakain sa restaurant',
    takeOut: 'Take out',
    takeOutNote: 'Iuuwi ang order',
    back: 'Bumalik',
    startOver: 'Magsimula muli',
  },
  ceb: {
    tagline: 'Tilawi ang matag gamayng tintasyon.',
    start: 'Sugdi ang imong order',
    chooseLanguage: 'Pilia ang pinulongan',
    howDine: 'Mokaon dinhi o take out?',
    dineIn: 'Mokaon dinhi',
    dineInNote: 'Dinhi mokaon sa restaurant',
    takeOut: 'Take out',
    takeOutNote: 'Dad-on ang order',
    back: 'Balik',
    startOver: 'Sugod pag-usab',
  },
  zh: {
    tagline: '品味每一份小诱惑。',
    start: '开始点餐',
    chooseLanguage: '请选择语言',
    howDine: '堂食还是外带？',
    dineIn: '堂食',
    dineInNote: '在餐厅用餐',
    takeOut: '外带',
    takeOutNote: '带走您的餐点',
    back: '返回',
    startOver: '重新开始',
  },
};

export default function Gate() {
  const [step, setStep] = useState('welcome');
  const [lang, setLang] = useState('en');
  const [service, setService] = useState(null);
  const t = TEXT[lang];

  const reset = () => {
    setStep('welcome');
    setLang('en');
    setService(null);
  };

  const chooseService = value => {
    setService(value);
    try {
      sessionStorage.setItem('grazia_lang', lang);
      sessionStorage.setItem('grazia_service', value);
    } catch {
      // Storage blocked: the kiosk still works.
    }
    setStep('app');
  };

  if (step === 'app') {
    return (
      <>
        <App />
        <div className="gate-bar">
          <span>{service === 'DINE_IN' ? t.dineIn : t.takeOut}</span>
          <button type="button" onClick={reset}>
            {t.startOver}
          </button>
        </div>
      </>
    );
  }

  if (step === 'welcome') {
    return (
      <div className="gate-screen">
        <h1 className="gate-brand">Grazia</h1>
        <p className="gate-tagline">{TEXT.en.tagline}</p>
        <button type="button" className="gate-btn gate-primary" onClick={() => setStep('language')}>
          {TEXT.en.start}
        </button>
      </div>
    );
  }

  if (step === 'language') {
    return (
      <div className="gate-screen">
        <h2 className="gate-title">Choose your language</h2>
        <p className="gate-tagline">Piliin ang wika · Pilia ang pinulongan · 请选择语言</p>
        <div className="gate-options">
          {LANGUAGES.map(l => (
            <button
              key={l.id}
              type="button"
              className="gate-btn"
              onClick={() => {
                setLang(l.id);
                setStep('service');
              }}
            >
              {l.label}
            </button>
          ))}
        </div>
        <button type="button" className="gate-link" onClick={reset}>
          {TEXT.en.back}
        </button>
      </div>
    );
  }

  return (
    <div className="gate-screen">
      <h2 className="gate-title">{t.howDine}</h2>
      <div className="gate-options">
        <button type="button" className="gate-btn" onClick={() => chooseService('DINE_IN')}>
          {t.dineIn}
          <small>{t.dineInNote}</small>
        </button>
        <button type="button" className="gate-btn" onClick={() => chooseService('TAKE_OUT')}>
          {t.takeOut}
          <small>{t.takeOutNote}</small>
        </button>
      </div>
      <button type="button" className="gate-link" onClick={() => setStep('language')}>
        {t.back}
      </button>
    </div>
  );
}
