// Rule-based complaint classifier
// Multilingual keyword maps: Telugu + Hindi + English

const CATEGORY_KEYWORDS = {
  roads: {
    te: ['గుంత', 'రోడ్డు', 'రహదారి', 'పాడు', 'మరమ్మత్తు', 'ఫుట్‌పాత్', 'డివైడర్', 'యాక్సిడెంట్', 'ప్రమాదం'],
    hi: ['गड्ढा', 'सड़क', 'रोड', 'टूटी', 'फुटपाथ', 'डिवाइडर', 'मरम्मत', 'दुर्घटना', 'खतरा'],
    en: ['pothole', 'road', 'footpath', 'pavement', 'divider', 'broken road', 'repair', 'accident', 'damage', 'crack'],
  },
  sewage: {
    te: ['మురుగు', 'నాలా', 'పైపు', 'దుర్గంధం', 'నిండి', 'కాలువ', 'మురికి', 'స్యూవరేజ్', 'నీరుపారుదల'],
    hi: ['नाली', 'सीवेज', 'नाला', 'बदबू', 'भरी', 'गंदगी', 'मल', 'नालीबंद', 'सीवर'],
    en: ['sewage', 'drain', 'drainage', 'smell', 'overflow', 'sewer', 'blockage', 'manhole', 'nala', 'dirty water'],
  },
  water: {
    te: ['నీళ్ళు', 'నీరు', 'నీటి', 'సప్లై', 'లీకేజ్', 'పైపు', 'ట్యాంక్', 'బోరు', 'ఒత్తిడి', 'కలుషితం'],
    hi: ['पानी', 'जल', 'टंकी', 'सप्लाई', 'लीकेज', 'पाइप', 'दबाव', 'बंद', 'गंदा', 'दूषित'],
    en: ['water', 'supply', 'pipe', 'leakage', 'tank', 'pressure', 'contamination', 'no water', 'borewell', 'shortage'],
  },
  streetlight: {
    te: ['దీపం', 'వెలుతురు', 'లైట్', 'వెలగడం', 'చీకటి', 'స్తంభం', 'ఎలక్ట్రిక్'],
    hi: ['बत्ती', 'रोशनी', 'लाइट', 'अंधेरा', 'खंभा', 'स्ट्रीटलाइट', 'बिजली'],
    en: ['light', 'streetlight', 'lamp', 'dark', 'pole', 'bulb', 'not working', 'flickering', 'broken light'],
  },
  garbage: {
    te: ['చెత్త', 'డంపింగ్', 'తొలగించడం', 'చెత్తపెట్టె', 'వ్యర్థాలు', 'సేకరణ'],
    hi: ['कूड़ा', 'कचरा', 'डंपिंग', 'गंदगी', 'कूड़ेदान', 'सफाई'],
    en: ['garbage', 'waste', 'trash', 'dump', 'rubbish', 'collection', 'litter', 'bins', 'disposal'],
  },
  health: {
    te: ['ఆరోగ్యం', 'జ్వరం', 'వ్యాధి', 'మొసళ్ళు', 'దోమలు', 'కలుషణం', 'సానిటేషన్', 'ప్రభుత్వ ఆసుపత్రి'],
    hi: ['स्वास्थ्य', 'बुखार', 'बीमारी', 'मच्छर', 'संक्रमण', 'स्वच्छता', 'अस्पताल', 'डेंगू', 'मलेरिया'],
    en: ['health', 'disease', 'mosquito', 'fever', 'infection', 'sanitation', 'hospital', 'dengue', 'malaria', 'sick'],
  },
  safety: {
    te: ['ప్రమాదం', 'భద్రత', 'వైర్', 'విద్యుత్', 'కుప్పలు', 'మంటలు', 'నిర్మాణం'],
    hi: ['खतरा', 'सुरक्षा', 'तार', 'बिजली', 'आग', 'निर्माण', 'असुरक्षित'],
    en: ['safety', 'hazard', 'electric', 'wire', 'fire', 'construction', 'danger', 'unsafe', 'accident'],
  },
}

const PRIORITY_MAP = {
  sewage: 'critical',
  health: 'critical',
  safety: 'critical',
  water: 'high',
  roads: 'high',
  streetlight: 'low',
  garbage: 'medium',
  other: 'low',
}

export function classifyComplaint(text) {
  if (!text || text.trim().length < 3) {
    return { category: 'other', priority: 'low', confidence: 0.3, language_detected: 'en' }
  }

  const lower = text.toLowerCase()
  const scores = {}
  let detectedLang = 'en'

  // Detect language by script
  const teluguChars = (text.match(/[\u0C00-\u0C7F]/g) || []).length
  const devanagariChars = (text.match(/[\u0900-\u097F]/g) || []).length
  if (teluguChars > 5) detectedLang = 'te'
  else if (devanagariChars > 5) detectedLang = 'hi'

  // Score each category across all languages
  for (const [cat, langMap] of Object.entries(CATEGORY_KEYWORDS)) {
    scores[cat] = 0
    for (const [lang, keywords] of Object.entries(langMap)) {
      for (const kw of keywords) {
        if (lower.includes(kw.toLowerCase())) {
          scores[cat] += lang === detectedLang ? 2 : 1
        }
      }
    }
  }

  // Find best match
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1])
  const [topCat, topScore] = sorted[0]
  const [, secondScore] = sorted[1] || ['', 0]

  // Calculate confidence
  const maxPossible = Math.max(...Object.values(CATEGORY_KEYWORDS).map(lm =>
    Object.values(lm).reduce((s, kws) => s + kws.length * 2, 0)
  ))
  const raw = topScore / maxPossible
  const confidence = topScore === 0 ? 0.25 : Math.min(0.99, 0.45 + raw * 4 + (topScore - secondScore) * 0.05)

  const category = topScore === 0 ? 'other' : topCat
  const priority = PRIORITY_MAP[category] || 'low'

  return { category, priority, confidence: Math.round(confidence * 100) / 100, language_detected: detectedLang }
}
