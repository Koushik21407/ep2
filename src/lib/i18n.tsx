import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type SupportedLang = 'en' | 'hi' | 'te';

const DEFAULT_LANG: SupportedLang = 'en';
const LS_KEY = 'synkro-lang';

const resources: Record<SupportedLang, Record<string, string>> = {
	en: {
		'app.title': 'Synkro',
		'cta.start': 'Start',
		'cta.start_hearing': 'Start Hearing Test',
		'cta.start_vision': 'Start Vision Test',
		'hearing.title': 'Digits-in-Noise Hearing Test',
		'hearing.instructions': 'Listen carefully and enter the 3 digits you hear',
		'vision.title': 'LogMAR Vision Test',
		'calibration.title': 'Environment Calibration',
		'calibration.retry': 'Retry',
		'dashboard.title': 'Your Dashboard',
	},
	hi: {
		'app.title': 'सिंक़्रो',
		'cta.start': 'शुरू करें',
		'cta.start_hearing': 'सुनवाई परीक्षण शुरू करें',
		'cta.start_vision': 'दृष्टि परीक्षण शुरू करें',
		'hearing.title': 'डिजिट-इन-नॉइज़ सुनवाई परीक्षण',
		'hearing.instructions': 'ध्यान से सुनें और सुने गए 3 अंक दर्ज करें',
		'vision.title': 'लॉगमार दृष्टि परीक्षण',
		'calibration.title': 'पर्यावरण कैलिब्रेशन',
		'calibration.retry': 'पुनः प्रयास',
		'dashboard.title': 'आपका डैशबोर्ड',
	},
	te: {
		'app.title': 'సిన్క్రో',
		'cta.start': 'ప్రారంభించండి',
		'cta.start_hearing': 'వినికిడి పరీక్ష ప్రారంభించండి',
		'cta.start_vision': 'దృష్టి పరీక్ష ప్రారంభించండి',
		'hearing.title': 'డిజిట్-ఇన్-నాయిస్ వినికిడి పరీక్ష',
		'hearing.instructions': 'శ్రద్ధగా విని మీరు విన్న 3 అంకెలను నమోదు చేయండి',
		'vision.title': 'లాగ్‌మార్ దృష్టి పరీక్ష',
		'calibration.title': 'పరిసర కాలిబ్రేషన్',
		'calibration.retry': 'మళ్లీ ప్రయత్నించండి',
		'dashboard.title': 'మీ డ్యాష్‌బోర్డ్',
	},
};

interface I18nContextValue {
	lang: SupportedLang;
	setLang: (lang: SupportedLang) => void;
	t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
	const [lang, setLangState] = useState<SupportedLang>(() => {
		const saved = localStorage.getItem(LS_KEY) as SupportedLang | null;
		return (saved && ['en','hi','te'].includes(saved)) ? saved : DEFAULT_LANG;
	});

	const setLang = (l: SupportedLang) => {
		setLangState(l);
		localStorage.setItem(LS_KEY, l);
		document.documentElement.lang = l;
	};

	useEffect(() => {
		document.documentElement.lang = lang;
	}, [lang]);

	const t = useMemo(() => {
		return (key: string) => resources[lang][key] ?? resources['en'][key] ?? key;
	}, [lang]);

	const value = useMemo(() => ({ lang, setLang, t }), [lang]);
	return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
	const ctx = useContext(I18nContext);
	if (!ctx) throw new Error('useI18n must be used within LanguageProvider');
	return ctx;
}

