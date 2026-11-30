import type { CategoryId, Language } from './servicesKnowledgeBase';

export const UI_COPY: Record<
  Language,
  {
    brandTagline: string;
    navVoice: string;
    navServices: string;
    navStudio: string;
    navAbout: string;
    heroHeadline: string;
    heroSubtitle: string;
    heroPhotoCaption: string;
    micLabelIdle: string;
    micLabelListening: string;
    micLabelProcessing: string;
    micLabelResponding: string;
    micLabelUnsupported: string;
    micLabelError: string;
    tapToSpeak: string;
    tapToStop: string;
    inputPlaceholder: string;
    askButton: string;
    autoSpeakLabel: string;
    listenAloud: string;
    pauseAudio: string;
    resumeAudio: string;
    stopAudio: string;
    readingStepPrefix: string;
    documentsTitle: string;
    stepsTitle: string;
    officialPortalLabel: string;
    helplineLabel: string;
    estimatedTimeLabel: string;
    noExactMatchNote: string;
    relatedQuestionsTitle: string;
    examplesHeading: string;
    examplesSubheading: string;
    categories: Record<CategoryId, string>;
    studioHeading: string;
    studioSubheading: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    footerCredit: string;
    unsupportedVoiceHint: string;
    permissionDeniedHint: string;
    noSpeechHint: string;
  }
> = {
  en: {
    brandTagline: 'Voice for Everyone. Access for All.',
    navVoice: 'Voice Guide',
    navServices: 'Services',
    navStudio: 'Picture Studio',
    navAbout: 'Disclaimer',
    heroHeadline: 'Speak a question. Get clear steps for everyday services.',
    heroSubtitle:
      'Ask in English or Hindi about scholarships, Aadhaar updates, ration cards, health cards, or free skill training—no complicated forms required.',
    heroPhotoCaption: 'Voice-first guidance designed for families, students, and senior citizens.',
    micLabelIdle: 'Ready to listen',
    micLabelListening: 'Listening to your question...',
    micLabelProcessing: 'Finding step-by-step guidance...',
    micLabelResponding: 'Guidance ready',
    micLabelUnsupported: 'Browser voice input unavailable — type your question below',
    micLabelError: 'Could not capture audio — try again or type below',
    tapToSpeak: 'Tap mic & speak',
    tapToStop: 'Stop listening',
    inputPlaceholder: 'Or type a question: e.g., How do I update my Aadhaar address?',
    askButton: 'Ask',
    autoSpeakLabel: 'Speak answers aloud',
    listenAloud: 'Listen aloud',
    pauseAudio: 'Pause',
    resumeAudio: 'Resume',
    stopAudio: 'Stop',
    readingStepPrefix: 'Reading step',
    documentsTitle: 'Documents to keep ready',
    stepsTitle: 'Step-by-step guidance',
    officialPortalLabel: 'Official portal',
    helplineLabel: 'Helpline',
    estimatedTimeLabel: 'Typical time',
    noExactMatchNote:
      'No exact keyword match found for that phrase—showing the closest citizen service guide below. Try asking about scholarships, Aadhaar, ration card, Ayushman, or skill training.',
    relatedQuestionsTitle: 'Related guides you can tap or ask',
    examplesHeading: 'Popular questions across India',
    examplesSubheading:
      'Tap any question card to hear and read the step-by-step guide right away.',
    categories: {
      all: 'All Services',
      scholarships: 'Scholarships',
      aadhaar: 'Aadhaar',
      ration: 'Ration Card',
      government: 'Gov Services',
      education: 'Education',
    },
    studioHeading: 'Point & Edit Picture Studio',
    studioSubheading:
      'Point at any part of a picture and speak or describe how to change it using Gemini Live API and Nano Banana.',
    disclaimerTitle: 'Important Non-Affiliation & Verification Notice',
    disclaimerBody:
      'BolIndia is an independent student hackathon prototype built for civic accessibility and is NOT affiliated with, endorsed by, or connected to any Government of India ministry, UIDAI, NFSA, or state agency. Always verify eligibility, fees, and current deadlines directly on official .gov.in or .nic.in portals before submitting applications.',
    footerCredit: 'BolIndia — Voice for Everyone. Access for All.',
    unsupportedVoiceHint:
      'Your browser does not support Web Speech API voice recognition (best supported in Chrome or Edge). You can type any question or tap an example below, and Listen Aloud still works.',
    permissionDeniedHint:
      'Microphone access was blocked. Allow microphone permission in your browser bar to speak, or type your question below.',
    noSpeechHint:
      'No speech was detected. Tap the microphone again and speak clearly, or type your question below.',
  },
  hi: {
    brandTagline: 'हर आवाज़ के लिए. हर सेवा तक पहुँच.',
    navVoice: 'आवाज़ गाइड',
    navServices: 'सेवाएँ',
    navStudio: 'पिक्चर स्टूडियो',
    navAbout: 'अस्वीकरण',
    heroHeadline: 'बोलकर पूछें। हर ज़रूरी सेवा की आसान चरण-दर-चरण जानकारी पाएँ।',
    heroSubtitle:
      'छात्रवृत्ति, आधार अपडेट, राशन कार्ड, आयुष्मान कार्ड या मुफ्त कौशल प्रशिक्षण के बारे में हिंदी या अंग्रेज़ी में पूछें—बिना किसी जटिल फॉर्म के।',
    heroPhotoCaption: 'परिवारों, छात्रों और वरिष्ठ नागरिकों के लिए सरल वॉइस-आधारित मार्गदर्शन।',
    micLabelIdle: 'सुनने के लिए तैयार',
    micLabelListening: 'आपका प्रश्न सुना जा रहा है...',
    micLabelProcessing: 'चरण-दर-चरण जानकारी खोज रहे हैं...',
    micLabelResponding: 'मार्गदर्शन तैयार है',
    micLabelUnsupported: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं — नीचे टाइप करें',
    micLabelError: 'आवाज़ रिकॉर्ड नहीं हो सकी — फिर प्रयास करें या नीचे लिखें',
    tapToSpeak: 'माइक दबाएँ और बोलें',
    tapToStop: 'सुनना रोकें',
    inputPlaceholder: 'या यहाँ लिखकर पूछें: जैसे आधार में पता कैसे बदलें?',
    askButton: 'पूछें',
    autoSpeakLabel: 'उत्तर बोलकर सुनाएँ',
    listenAloud: 'सुनें',
    pauseAudio: 'रोकें',
    resumeAudio: 'जारी रखें',
    stopAudio: 'बंद करें',
    readingStepPrefix: 'पढ़ा जा रहा चरण',
    documentsTitle: 'तैयार रखने योग्य दस्तावेज़',
    stepsTitle: 'चरण-दर-चरण मार्गदर्शन',
    officialPortalLabel: 'आधिकारिक पोर्टल',
    helplineLabel: 'हेल्पलाइन',
    estimatedTimeLabel: 'अनुमानित समय',
    noExactMatchNote:
      'इस वाक्य से सटीक मेल नहीं मिला—नीचे सबसे नज़दीकी सेवा मार्गदर्शिका दिखाई गई है। आप छात्रवृत्ति, आधार, राशन कार्ड, आयुष्मान या कौशल प्रशिक्षण के बारे में पूछ सकते हैं।',
    relatedQuestionsTitle: 'अन्य संबंधित सेवाएँ जिन्हें आप पूछ सकते हैं',
    examplesHeading: 'भारत में सबसे ज़्यादा पूछे जाने वाले प्रश्न',
    examplesSubheading:
      'किसी भी कार्ड पर टैप करें और तुरंत चरण-दर-चरण मार्गदर्शन पढ़ें व सुनें।',
    categories: {
      all: 'सभी सेवाएँ',
      scholarships: 'छात्रवृत्ति',
      aadhaar: 'आधार',
      ration: 'राशन कार्ड',
      government: 'सरकारी सेवाएँ',
      education: 'शिक्षा',
    },
    studioHeading: 'पॉइंट एंड एडिट पिक्चर स्टूडियो',
    studioSubheading:
      'तस्वीर के किसी हिस्से की ओर इशारा करें और Gemini Live API तथा Nano Banana से उसे बदलने के लिए बोलें या लिखें।',
    disclaimerTitle: 'महत्वपूर्ण सूचना एवं अस्वीकरण',
    disclaimerBody:
      'BolIndia एक स्वतंत्र छात्र हैकाथॉन प्रोटोटाइप है और किसी भी सरकारी विभाग, भारत सरकार, UIDAI, NFSA या राज्य एजेंसी से संबद्ध नहीं है। आवेदन करने से पहले पात्रता, शुल्क और अंतिम तिथि की पुष्टि हमेशा आधिकारिक .gov.in या .nic.in वेबसाइट पर ही करें।',
    footerCredit: 'BolIndia — हर आवाज़ के लिए. हर सेवा तक पहुँच.',
    unsupportedVoiceHint:
      'आपके ब्राउज़र में Web Speech API वॉइस इनपुट समर्थित नहीं है (Chrome या Edge में सबसे बेहतर काम करता है)। आप नीचे प्रश्न लिख सकते हैं या उदाहरण चुन सकते हैं।',
    permissionDeniedHint:
      'माइक्रोफ़ोन की अनुमति नहीं मिली। बोलने के लिए ब्राउज़र में माइक अनुमति दें, या नीचे अपना प्रश्न टाइप करें।',
    noSpeechHint:
      'कोई आवाज़ सुनाई नहीं दी। कृपया फिर से माइक दबाकर स्पष्ट बोलें या नीचे लिखें।',
  },
};
