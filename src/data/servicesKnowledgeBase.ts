export type Language = 'en' | 'hi';

export type CategoryId =
  | 'all'
  | 'scholarships'
  | 'aadhaar'
  | 'ration'
  | 'government'
  | 'education';

export interface GuidanceStep {
  title: string;
  detail: string;
}

export interface LocalizedGuidance {
  title: string;
  categoryLabel: string;
  summary: string;
  questionPrompt: string;
  estimatedTime: string;
  officialPortal: string;
  helpline: string;
  documentsNeeded: string[];
  steps: GuidanceStep[];
}

export interface ServiceGuide {
  id: string;
  category: Exclude<CategoryId, 'all'>;
  keywords: string[];
  en: LocalizedGuidance;
  hi: LocalizedGuidance;
}

export const SERVICE_GUIDES: ServiceGuide[] = [
  {
    id: 'nsp-scholarship',
    category: 'scholarships',
    keywords: [
      'scholarship',
      'nsp',
      'national scholarship portal',
      'student aid',
      'college scholarship',
      'school scholarship',
      'post matric',
      'pre matric',
      'stipend',
      'fees help',
      'छात्रवृत्ति',
      'स्कॉलरशिप',
      'पढ़ाई के लिए पैसा',
      'वजीफा',
      'scholarship kaise milegi',
      'chhatravritti',
    ],
    en: {
      title: 'Apply on the National Scholarship Portal (NSP)',
      categoryLabel: 'Scholarships',
      summary:
        'Students from Class 1 to postgraduate level can apply for central and state scholarships through One-Time Registration (OTR) on the National Scholarship Portal.',
      questionPrompt: 'How do I apply for a government scholarship on NSP?',
      estimatedTime: '20–30 minutes online',
      officialPortal: 'scholarships.gov.in',
      helpline: '0120-6619540',
      documentsNeeded: [
        'Aadhaar Card (linked to mobile number for face/OTP verification)',
        'Bank passbook or account details seeded with Aadhaar',
        'Previous year marksheet and current school/college bonafide ID',
        'Family income certificate and caste/category certificate (if applicable)',
      ],
      steps: [
        {
          title: 'Complete One-Time Registration (OTR)',
          detail:
            'Visit scholarships.gov.in and generate your 14-digit OTR number using Aadhaar e-KYC and your active mobile number.',
        },
        {
          title: 'Check eligible schemes',
          detail:
            'Log in with your OTR ID and select your state, class, and family income bracket to view Pre-Matric, Post-Matric, or Merit-cum-Means schemes.',
        },
        {
          title: 'Fill academic and bank details',
          detail:
            'Enter your institute name, roll number, previous percentage, and Aadhaar-linked bank account so funds can transfer via DBT.',
        },
        {
          title: 'Upload documents and submit before deadline',
          detail:
            'Upload scanned copies if requested for your scheme amount, preview every field, submit, and print the application receipt for your school nodal officer.',
        },
      ],
    },
    hi: {
      title: 'नेशनल स्कॉलरशिप पोर्टल (NSP) पर छात्रवृत्ति आवेदन',
      categoryLabel: 'छात्रवृत्ति',
      summary:
        'कक्षा 1 से लेकर कॉलेज और पोस्ट-ग्रेजुएट छात्र नेशनल स्कॉलरशिप पोर्टल पर वन-टाइम रजिस्ट्रेशन (OTR) के ज़रिए केंद्र और राज्य की छात्रवृत्तियों के लिए आवेदन कर सकते हैं।',
      questionPrompt: 'मैं सरकारी छात्रवृत्ति (स्कॉलरशिप) के लिए आवेदन कैसे करूँ?',
      estimatedTime: '20–30 मिनट ऑनलाइन',
      officialPortal: 'scholarships.gov.in',
      helpline: '0120-6619540',
      documentsNeeded: [
        'आधार कार्ड (मोबाइल नंबर से लिंक होना ज़रूरी)',
        'आधार से जुड़ा बैंक खाता और पासबुक विवरण',
        'पिछली कक्षा की मार्कशीट और वर्तमान स्कूल/कॉलेज का बोनाफाइड प्रमाणपत्र',
        'परिवार का आय प्रमाणपत्र और जाति प्रमाणपत्र (यदि लागू हो)',
      ],
      steps: [
        {
          title: 'वन-टाइम रजिस्ट्रेशन (OTR) पूरा करें',
          detail:
            'scholarships.gov.in पर जाएँ और आधार e-KYC तथा अपने मोबाइल नंबर से 14 अंकों का OTR नंबर बनाएँ।',
        },
        {
          title: 'अपनी पात्र योजना चुनें',
          detail:
            'OTR से लॉग इन करें और अपना राज्य, कक्षा तथा पारिवारिक आय चुनकर प्री-मैट्रिक, पोस्ट-मैट्रिक या मेरिट छात्रवृत्ति योजनाएँ देखें।',
        },
        {
          title: 'शैक्षणिक और बैंक विवरण भरें',
          detail:
            'अपने संस्थान का नाम, रोल नंबर, पिछले अंक और आधार-लिंक्ड बैंक खाता दर्ज करें ताकि पैसा सीधे DBT से आए।',
        },
        {
          title: 'दस्तावेज़ अपलोड कर सबमिट करें',
          detail:
            'ज़रूरी दस्तावेज़ अपलोड करें, फॉर्म की जाँच करें, सबमिट करें और रसीद प्रिंट करके अपने स्कूल या कॉलेज में सत्यापन के लिए दें।',
        },
      ],
    },
  },
  {
    id: 'college-pm-usp',
    category: 'scholarships',
    keywords: [
      'college fee',
      'central sector',
      'pm usp',
      'merit scholarship',
      'after 12th scholarship',
      '12वीं के बाद छात्रवृत्ति',
      'कॉलेज छात्रवृत्ति',
    ],
    en: {
      title: 'Central Sector College Scholarship (PM-USP) After Class 12',
      categoryLabel: 'Scholarships',
      summary:
        'Top 20th percentile Class 12 board students from families earning under ₹4.5 lakh/year can receive ₹12,000–₹20,000 per year for college and university studies.',
      questionPrompt: 'What scholarships are available after Class 12 for college students?',
      estimatedTime: '25 minutes online',
      officialPortal: 'scholarships.gov.in',
      helpline: '011-23386451',
      documentsNeeded: [
        'Class 12 board marksheet showing top 20th percentile eligibility',
        'Valid family income certificate (below ₹4.5 lakh per annum)',
        'Aadhaar card and active bank account',
        'College admission proof or current year fee receipt',
      ],
      steps: [
        {
          title: 'Verify Class 12 merit eligibility',
          detail:
            'Confirm on your state/central board list or NSP portal that your Class 12 score falls within the top 20th percentile of your stream.',
        },
        {
          title: 'Log in to NSP with OTR',
          detail:
            'Use your One-Time Registration ID on scholarships.gov.in and choose Department of Higher Education — PM-USP Central Sector Scheme.',
        },
        {
          title: 'Submit institute verification',
          detail:
            'After online submission, ask your college registrar or scholarship cell to approve your form on the NSP institute portal.',
        },
        {
          title: 'Renew every academic year',
          detail:
            'Maintain at least 50% marks and 75% attendance each year to renew the scholarship through your degree.',
        },
      ],
    },
    hi: {
      title: '12वीं के बाद कॉलेज के लिए सेंट्रल सेक्टर छात्रवृत्ति (PM-USP)',
      categoryLabel: 'छात्रवृत्ति',
      summary:
        '12वीं बोर्ड में शीर्ष 20 पर्सेंटाइल में आने वाले छात्र, जिनके परिवार की वार्षिक आय ₹4.5 लाख से कम है, कॉलेज की पढ़ाई के लिए सालाना ₹12,000–₹20,000 पा सकते हैं।',
      questionPrompt: '12वीं के बाद कॉलेज छात्रों के लिए कौन-सी छात्रवृत्ति मिलती है?',
      estimatedTime: '25 मिनट ऑनलाइन',
      officialPortal: 'scholarships.gov.in',
      helpline: '011-23386451',
      documentsNeeded: [
        '12वीं बोर्ड की मार्कशीट',
        'परिवार का आय प्रमाणपत्र (₹4.5 लाख वार्षिक से कम)',
        'आधार कार्ड और सक्रिय बैंक खाता',
        'कॉलेज एडमिशन या फीस रसीद',
      ],
      steps: [
        {
          title: 'बोर्ड मेरिट पात्रता जाँचें',
          detail:
            'सुनिश्चित करें कि आपके 12वीं के अंक आपके बोर्ड की स्ट्रीम में शीर्ष 20 पर्सेंटाइल में आते हैं।',
        },
        {
          title: 'NSP पोर्टल पर आवेदन चुनें',
          detail:
            'scholarships.gov.in पर OTR से लॉग इन करें और Department of Higher Education के अंतर्गत PM-USP Central Sector Scheme चुनें।',
        },
        {
          title: 'कॉलेज से सत्यापन कराएँ',
          detail:
            'ऑनलाइन आवेदन के बाद अपने कॉलेज के छात्रवृत्ति विभाग से फॉर्म को ऑनलाइन वेरिफाई करवाएँ।',
        },
        {
          title: 'हर साल रिन्यू करें',
          detail:
            'आगे के वर्षों में लाभ जारी रखने के लिए कम से कम 50% अंक और 75% उपस्थिति बनाए रखें।',
        },
      ],
    },
  },
  {
    id: 'aadhaar-address-update',
    category: 'aadhaar',
    keywords: [
      'aadhaar',
      'aadhar',
      'address',
      'update address',
      'change address',
      'myaadhaar',
      'uidai',
      'आधार',
      'पता बदलना',
      'एड्रेस अपडेट',
      'आधार में पता',
      'aadhar card address change',
      'aadhaar kaise update kare',
    ],
    en: {
      title: 'Update Your Address on Aadhaar Online',
      categoryLabel: 'Aadhaar Services',
      summary:
        'If your mobile number is linked to Aadhaar, you can update your residential address from home on the myAadhaar portal using a valid proof of address.',
      questionPrompt: 'How do I change or update my address in Aadhaar?',
      estimatedTime: '10 minutes online · 7–15 days approval',
      officialPortal: 'myaadhaar.uidai.gov.in',
      helpline: '1947 (Toll-Free)',
      documentsNeeded: [
        'Aadhaar number with an active linked mobile number for OTP',
        'One valid Proof of Address (electricity/water bill, bank passbook, passport, rent agreement, or voter ID)',
        'Digital payment method (₹50 standard UIDAI fee)',
      ],
      steps: [
        {
          title: 'Sign in on myAadhaar portal',
          detail:
            'Open myaadhaar.uidai.gov.in, click Login, enter your 12-digit Aadhaar number, captcha, and the 6-digit OTP sent to your registered mobile.',
        },
        {
          title: 'Select Address Update',
          detail:
            'Choose "Address Update" -> "Update Aadhaar Online", then review your existing address before clicking Proceed.',
        },
        {
          title: 'Enter new address and upload proof',
          detail:
            'Type your new address carefully in English (and verify the auto-filled local language spelling), select your document type, and upload a clear scan.',
        },
        {
          title: 'Pay ₹50 and save your SRN',
          detail:
            'Complete the ₹50 online payment and note your Service Request Number (SRN) to track status and download the updated e-Aadhaar.',
        },
      ],
    },
    hi: {
      title: 'आधार कार्ड में पता (Address) ऑनलाइन अपडेट करें',
      categoryLabel: 'आधार सेवाएँ',
      summary:
        'यदि आपका मोबाइल नंबर आधार से जुड़ा है, तो आप myAadhaar पोर्टल पर घर बैठे वैध पते का प्रमाण अपलोड करके अपना पता बदल सकते हैं।',
      questionPrompt: 'आधार कार्ड में पता (एड्रेस) ऑनलाइन कैसे बदलें?',
      estimatedTime: '10 मिनट ऑनलाइन · 7–15 दिन में अपडेट',
      officialPortal: 'myaadhaar.uidai.gov.in',
      helpline: '1947 (टोल-फ्री)',
      documentsNeeded: [
        'आधार नंबर और उससे जुड़ा सक्रिय मोबाइल नंबर (OTP के लिए)',
        'पते का एक वैध प्रमाण (बिजली/पानी बिल, बैंक पासबुक, पासपोर्ट, किरायानामा या वोटर आईडी)',
        '₹50 ऑनलाइन शुल्क भुगतान के लिए UPI या कार्ड',
      ],
      steps: [
        {
          title: 'myAadhaar पोर्टल पर लॉग इन करें',
          detail:
            'myaadhaar.uidai.gov.in खोलें, Login पर क्लिक करें और 12 अंकों का आधार नंबर तथा मोबाइल पर आया OTP दर्ज करें।',
        },
        {
          title: 'Address Update विकल्प चुनें',
          detail:
            '"Address Update" और फिर "Update Aadhaar Online" पर जाएँ और आगे बढ़ें।',
        },
        {
          title: 'नया पता भरें और दस्तावेज़ अपलोड करें',
          detail:
            'नया पता सही वर्तनी में भरें, हिंदी अनुवाद जाँचें, और पते के प्रमाण की साफ फोटो या PDF अपलोड करें।',
        },
        {
          title: '₹50 शुल्क भरें और SRN संभाल कर रखें',
          detail:
            '₹50 का भुगतान करें और मिला हुआ SRN नंबर संभाल कर रखें ताकि आप स्टेटस ट्रैक कर सकें और नया ई-आधार डाउनलोड कर सकें।',
        },
      ],
    },
  },
  {
    id: 'aadhaar-mobile-link',
    category: 'aadhaar',
    keywords: [
      'mobile number',
      'link phone',
      'aadhaar mobile',
      'otp not coming',
      'aadhaar seva kendra',
      'मोबाइल नंबर जोड़ना',
      'आधार में नंबर',
      'mobile link',
      'e-aadhaar',
      'download aadhaar',
      'pvc card',
    ],
    en: {
      title: 'Link Mobile Number or Download e-Aadhaar',
      categoryLabel: 'Aadhaar Services',
      summary:
        'Linking or changing a mobile number requires an in-person biometric check at an Aadhaar Seva Kendra, while e-Aadhaar download and PVC card orders are instant online.',
      questionPrompt: 'How can I link my mobile number to Aadhaar or download e-Aadhaar?',
      estimatedTime: '15–30 minutes at Kendra · ₹50 fee',
      officialPortal: 'appointments.uidai.gov.in',
      helpline: '1947 (Toll-Free)',
      documentsNeeded: [
        'Your original Aadhaar card or Aadhaar number',
        'Active mobile phone with the number you want to link',
        'No extra address/ID document is needed just for mobile number update',
      ],
      steps: [
        {
          title: 'Book an Aadhaar Seva Kendra slot',
          detail:
            'Visit appointments.uidai.gov.in (or bhuvan.nrsc.gov.in/aadhaar) to find the nearest Aadhaar Seva Kendra, bank, or post office centre and book a time slot.',
        },
        {
          title: 'Visit in person for biometric verification',
          detail:
            'Because mobile numbers control bank and OTP access, online mobile updates are not allowed—visit the centre for a quick fingerprint/iris check.',
        },
        {
          title: 'Pay the ₹50 update fee',
          detail:
            'Pay the standard ₹50 fee at the counter and collect the acknowledgement slip with your Update Request Number (URN).',
        },
        {
          title: 'Download e-Aadhaar once linked',
          detail:
            'Within a few days, visit myaadhaar.uidai.gov.in to download your password-protected e-Aadhaar PDF (password: first 4 letters of name in CAPS + birth year).',
        },
      ],
    },
    hi: {
      title: 'आधार में मोबाइल नंबर जोड़ें या ई-आधार डाउनलोड करें',
      categoryLabel: 'आधार सेवाएँ',
      summary:
        'आधार में मोबाइल नंबर जोड़ने या बदलने के लिए नज़दीकी आधार सेवा केंद्र पर बायोमेट्रिक सत्यापन ज़रूरी है, जबकि ई-आधार डाउनलोड और PVC कार्ड ऑर्डर ऑनलाइन तुरंत हो जाते हैं।',
      questionPrompt: 'आधार में मोबाइल नंबर कैसे जुड़वाएँ या ई-आधार कैसे डाउनलोड करें?',
      estimatedTime: 'केंद्र पर 15–30 मिनट · ₹50 शुल्क',
      officialPortal: 'appointments.uidai.gov.in',
      helpline: '1947 (टोल-फ्री)',
      documentsNeeded: [
        'आपका आधार नंबर या मूल आधार कार्ड',
        'वह चालू मोबाइल नंबर जिसे आप लिंक कराना चाहते हैं',
        'केवल मोबाइल नंबर अपडेट के लिए अलग दस्तावेज़ की आवश्यकता नहीं होती',
      ],
      steps: [
        {
          title: 'आधार सेवा केंद्र पर अपॉइंटमेंट बुक करें',
          detail:
            'appointments.uidai.gov.in पर जाकर नज़दीकी आधार सेवा केंद्र, बैंक या डाकघर चुनें और समय बुक करें।',
        },
        {
          title: 'केंद्र पर जाकर बायोमेट्रिक सत्यापन कराएँ',
          detail:
            'सुरक्षा कारणों से मोबाइल नंबर ऑनलाइन नहीं बदलता; केंद्र पर फिंगरप्रिंट या आँखों के स्कैन से आपका नंबर जोड़ा जाता है।',
        },
        {
          title: '₹50 शुल्क और रसीद प्राप्त करें',
          detail:
            'काउंटर पर निर्धारित ₹50 शुल्क जमा करें और URN नंबर वाली रसीद अवश्य लें।',
        },
        {
          title: 'ई-आधार डाउनलोड करें',
          detail:
            'कुछ दिनों में नंबर जुड़ने के बाद myaadhaar.uidai.gov.in से ई-आधार PDF डाउनलोड करें (पासवर्ड: नाम के पहले 4 बड़े अक्षर + जन्म वर्ष)।',
        },
      ],
    },
  },
  {
    id: 'ration-card-apply',
    category: 'ration',
    keywords: [
      'ration',
      'ration card',
      'nfsa',
      'pds',
      'food security',
      'add member',
      'one nation one ration',
      'ekyc ration',
      'राशन',
      'राशन कार्ड',
      'राशन कार्ड कैसे बनाएं',
      'नाम जुड़वाना',
      'ration card kaise banaye',
      'khadya suraksha',
    ],
    en: {
      title: 'Apply for a Ration Card or Add a Family Member',
      categoryLabel: 'Ration Card',
      summary:
        'Ration cards are issued by your State Food & Civil Supplies Department (NFSA) and work across India under One Nation One Ration Card.',
      questionPrompt: 'How do I apply for a new ration card or add a family member?',
      estimatedTime: '15–30 days state verification',
      officialPortal: 'nfsa.gov.in (or State e-District / Food Portal)',
      helpline: '1967 / 14445 (Toll-Free)',
      documentsNeeded: [
        'Aadhaar cards of all family members (with mobile numbers)',
        'Passport-size photo of the head of household (often eldest woman)',
        'Address proof (electricity bill, voter ID, or rent agreement)',
        'Family income details and bank passbook copy',
      ],
      steps: [
        {
          title: 'Open your State Food / e-District portal',
          detail:
            'Visit nfsa.gov.in -> "Ration Cards" -> "Apply for Ration Card" to jump directly to your state portal (or visit a Common Service Centre / CSC).',
        },
        {
          title: 'Register household details',
          detail:
            'Enter the head of family details, complete residential address, and add each member’s name, age, relation, and Aadhaar number.',
        },
        {
          title: 'Upload documents and submit',
          detail:
            'Attach address proof, income details, and family photo, then submit to receive an application reference number.',
        },
        {
          title: 'Complete e-KYC at your Fair Price Shop',
          detail:
            'Once approved, visit your nearest ration shop for biometric e-KYC so your family can draw subsidised foodgrains anywhere in India.',
        },
      ],
    },
    hi: {
      title: 'नया राशन कार्ड बनवाएँ या परिवार का नाम जुड़वाएँ',
      categoryLabel: 'राशन कार्ड',
      summary:
        'राशन कार्ड आपके राज्य के खाद्य एवं रसद विभाग (NFSA) द्वारा जारी किया जाता है और "वन नेशन वन राशन कार्ड" के तहत पूरे भारत में मान्य है।',
      questionPrompt: 'नया राशन कार्ड कैसे बनवाएँ या परिवार के सदस्य का नाम कैसे जोड़ें?',
      estimatedTime: 'राज्य सत्यापन में 15–30 दिन',
      officialPortal: 'nfsa.gov.in (या राज्य खाद्य/ई-डिस्ट्रिक्ट पोर्टल)',
      helpline: '1967 / 14445 (टोल-फ्री)',
      documentsNeeded: [
        'परिवार के सभी सदस्यों के आधार कार्ड',
        'परिवार की मुखिया (आमतौर पर सबसे बड़ी महिला) की पासपोर्ट फोटो',
        'पते का प्रमाण (बिजली बिल, वोटर आईडी या किरायानामा)',
        'परिवार की आय विवरण और बैंक पासबुक की प्रति',
      ],
      steps: [
        {
          title: 'अपने राज्य के खाद्य या ई-डिस्ट्रिक्ट पोर्टल पर जाएँ',
          detail:
            'nfsa.gov.in पर जाकर "Ration Cards" से अपने राज्य के पोर्टल पर जाएँ, या नज़दीकी जन सेवा केंद्र (CSC) से आवेदन करें।',
        },
        {
          title: 'मुखिया और सभी सदस्यों का विवरण भरें',
          detail:
            'परिवार के मुखिया का नाम, पूरा पता और हर सदस्य का नाम, उम्र, रिश्ता व आधार नंबर सही-सही दर्ज करें।',
        },
        {
          title: 'दस्तावेज़ अपलोड कर रसीद लें',
          detail:
            'पते का प्रमाण, आय विवरण और फोटो अपलोड करके आवेदन सबमिट करें और आवेदन संख्या संभाल कर रखें।',
        },
        {
          title: 'राशन डीलर के पास e-KYC पूरा करें',
          detail:
            'कार्ड स्वीकृत होने पर नज़दीकी उचित मूल्य की दुकान पर फिंगरप्रिंट से e-KYC कराएँ ताकि आप देश में कहीं भी राशन ले सकें।',
        },
      ],
    },
  },
  {
    id: 'ayushman-bharat',
    category: 'government',
    keywords: [
      'ayushman',
      'pmjay',
      'health card',
      'hospital',
      'medical insurance',
      'abha',
      'आयुष्मान',
      'आयुष्मान कार्ड',
      'इलाज',
      'अस्पताल कार्ड',
      'ayushman card kaise banaye',
    ],
    en: {
      title: 'Check Eligibility & Download Ayushman Bharat Health Card',
      categoryLabel: 'Government Services',
      summary:
        'Eligible families get up to ₹5 lakh per year in cashless secondary and tertiary hospital care across empanelled public and private hospitals under AB PM-JAY.',
      questionPrompt: 'How do I check eligibility and get an Ayushman Bharat card?',
      estimatedTime: '15 minutes online',
      officialPortal: 'beneficiary.nha.gov.in',
      helpline: '14555 (Toll-Free)',
      documentsNeeded: [
        'Aadhaar card (linked to mobile for e-KYC)',
        'Ration card or state family ID',
        'Registered mobile number for OTP verification',
      ],
      steps: [
        {
          title: 'Check beneficiary eligibility',
          detail:
            'Open beneficiary.nha.gov.in (or the official Ayushman App), log in with your mobile OTP, and search using your state, Aadhaar number, or ration card.',
        },
        {
          title: 'Complete Aadhaar e-KYC',
          detail:
            'If your family name appears in the list, click "Do e-KYC" next to your name and verify with Aadhaar OTP or face authentication.',
        },
        {
          title: 'Capture a live photo',
          detail:
            'Take a clear selfie or photo inside the portal/app and confirm your PIN code and mobile number.',
        },
        {
          title: 'Download your Ayushman card',
          detail:
            'Once verified (often within minutes to 24 hours), download your Ayushman card PDF to show at any empanelled hospital.',
        },
      ],
    },
    hi: {
      title: 'आयुष्मान भारत कार्ड की पात्रता जाँचें और डाउनलोड करें',
      categoryLabel: 'सरकारी सेवाएँ',
      summary:
        'पात्र परिवारों को AB PM-JAY योजना के तहत सूचीबद्ध सरकारी और निजी अस्पतालों में प्रति वर्ष ₹5 लाख तक का मुफ्त (कैशलेस) इलाज मिलता है।',
      questionPrompt: 'आयुष्मान भारत कार्ड की पात्रता कैसे जाँचें और कार्ड कैसे बनवाएँ?',
      estimatedTime: '15 मिनट ऑनलाइन',
      officialPortal: 'beneficiary.nha.gov.in',
      helpline: '14555 (टोल-फ्री)',
      documentsNeeded: [
        'आधार कार्ड (e-KYC के लिए मोबाइल से लिंक)',
        'राशन कार्ड या राज्य परिवार आईडी',
        'OTP सत्यापन के लिए चालू मोबाइल नंबर',
      ],
      steps: [
        {
          title: 'पोर्टल या ऐप पर अपनी पात्रता जाँचें',
          detail:
            'beneficiary.nha.gov.in या Ayushman App खोलें, मोबाइल OTP से लॉग इन करें और अपने राज्य, आधार या राशन कार्ड नंबर से नाम खोजें।',
        },
        {
          title: 'आधार e-KYC पूरा करें',
          detail:
            'सूची में नाम दिखने पर "Do e-KYC" चुनें और आधार OTP या फेस स्कैन से पहचान सत्यापित करें।',
        },
        {
          title: 'ताज़ा फोटो और पिनकोड दर्ज करें',
          detail:
            'अपनी स्पष्ट फोटो अपलोड/कैप्चर करें और मोबाइल नंबर व पिनकोड की पुष्टि करें।',
        },
        {
          title: 'आयुष्मान कार्ड डाउनलोड करें',
          detail:
            'सत्यापन पूरा होने पर पोर्टल से आयुष्मान कार्ड डाउनलोड करें और ज़रूरत पड़ने पर सूचीबद्ध अस्पताल में दिखाएँ।',
        },
      ],
    },
  },
  {
    id: 'pm-kisan',
    category: 'government',
    keywords: [
      'pm kisan',
      'kisan',
      'farmer',
      'installment',
      'kisan samman nidhi',
      'किसान',
      'पीएम किसान',
      'किसान सम्मान निधि',
      '2000 rupaye',
      'kisan kist',
    ],
    en: {
      title: 'PM-KISAN Farmer Support Registration & Status Check',
      categoryLabel: 'Government Services',
      summary:
        'Eligible landholding farmer families receive ₹6,000 per year in three ₹2,000 instalments directly into their Aadhaar-seeded bank accounts.',
      questionPrompt: 'How do I register or check my PM-KISAN instalment status?',
      estimatedTime: '15 minutes online',
      officialPortal: 'pmkisan.gov.in',
      helpline: '155261 / 011-24300606',
      documentsNeeded: [
        'Aadhaar card with mobile number linked',
        'Land ownership records (Khatauni / RoR)',
        'Aadhaar-seeded savings bank account',
      ],
      steps: [
        {
          title: 'Check status or register on pmkisan.gov.in',
          detail:
            'Open pmkisan.gov.in and go to "Farmers Corner". Use "Know Your Status" for existing accounts or "New Farmer Registration" to apply.',
        },
        {
          title: 'Complete mandatory e-KYC',
          detail:
            'Select "e-KYC" in Farmers Corner, enter your Aadhaar number, and verify via OTP (or biometric verification at a CSC).',
        },
        {
          title: 'Verify land seeding & bank DBT',
          detail:
            'Ensure your state revenue office has marked Land Seeding = Yes and your bank account has Aadhaar DBT enabled.',
        },
        {
          title: 'Track upcoming instalments',
          detail:
            'Return to "Know Your Status" anytime using your registration number to confirm instalment dates and payment status.',
        },
      ],
    },
    hi: {
      title: 'पीएम किसान सम्मान निधि पंजीकरण और किस्त स्टेटस जाँच',
      categoryLabel: 'सरकारी सेवाएँ',
      summary:
        'पात्र भूमिधारक किसान परिवारों को हर साल ₹6,000 की आर्थिक सहायता तीन ₹2,000 की किस्तों में सीधे बैंक खाते में मिलती है।',
      questionPrompt: 'पीएम किसान में नया पंजीकरण या किस्त का स्टेटस कैसे देखें?',
      estimatedTime: '15 मिनट ऑनलाइन',
      officialPortal: 'pmkisan.gov.in',
      helpline: '155261 / 011-24300606',
      documentsNeeded: [
        'आधार कार्ड (मोबाइल से लिंक)',
        'ज़मीन के कागज़ात (खतौनी / भू-अभिलेख)',
        'आधार DBT से जुड़ा बैंक खाता',
      ],
      steps: [
        {
          title: 'pmkisan.gov.in के Farmers Corner पर जाएँ',
          detail:
            'पोर्टल पर "Know Your Status" से अपनी किस्त की स्थिति देखें या नए आवेदन के लिए "New Farmer Registration" चुनें।',
        },
        {
          title: 'ज़रूरी e-KYC पूरा करें',
          detail:
            '"e-KYC" विकल्प पर आधार नंबर डालकर OTP से सत्यापन करें या नज़दीकी जन सेवा केंद्र (CSC) से बायोमेट्रिक KYC कराएँ।',
        },
        {
          title: 'भूमि और बैंक DBT सीडिंग जाँचें',
          detail:
            'सुनिश्चित करें कि आपके स्टेटस में Land Seeding और Aadhaar Bank Seeding दोनों "Yes" दिख रहे हों।',
        },
        {
          title: 'किस्त का भुगतान ट्रैक करें',
          detail:
            'रजिस्ट्रेशन नंबर से समय-समय पर "Know Your Status" पर भुगतान की तारीख और बैंक विवरण जाँचें।',
        },
      ],
    },
  },
  {
    id: 'certificates-edistrict',
    category: 'government',
    keywords: [
      'income certificate',
      'caste certificate',
      'domicile',
      'residence certificate',
      'birth certificate',
      'digilocker',
      'आय प्रमाण पत्र',
      'जाति प्रमाण पत्र',
      'निवास प्रमाण पत्र',
      'डिजिलॉकर',
      'aay praman patra',
      'jati praman patra',
    ],
    en: {
      title: 'Income, Caste, or Residence Certificate & DigiLocker Storage',
      categoryLabel: 'Government Services',
      summary:
        'Apply for official Income, Caste, or Domicile certificates online via your State e-District portal and store verified digital copies in DigiLocker.',
      questionPrompt: 'How do I apply for an Income, Caste, or Residence certificate?',
      estimatedTime: '7–15 days state processing',
      officialPortal: 'services.india.gov.in / digilocker.gov.in',
      helpline: 'Local Tehsil / State e-District Helpdesk',
      documentsNeeded: [
        'Aadhaar card and passport-size photo',
        'Self-declaration form signed by applicant',
        'Address proof & salary/income proof (or Tehsildar/Patwari verification)',
      ],
      steps: [
        {
          title: 'Locate your State e-District portal',
          detail:
            'Search your state on services.india.gov.in or visit your local Common Service Centre (CSC) / Citizen Facilitation Centre.',
        },
        {
          title: 'Fill the certificate application',
          detail:
            'Choose Income, Caste, or Residence certificate, enter family and address details accurately, and upload scanned proofs.',
        },
        {
          title: 'Download signed certificate after verification',
          detail:
            'Once the Tehsildar or Revenue Officer approves your application, download the digitally signed QR-coded PDF.',
        },
        {
          title: 'Save in DigiLocker for paperless use',
          detail:
            'Sign in to digilocker.gov.in with your Aadhaar to fetch and store your certificates, marksheets, and IDs anytime.',
        },
      ],
    },
    hi: {
      title: 'आय, जाति या निवास प्रमाणपत्र और डिजिलॉकर उपयोग',
      categoryLabel: 'सरकारी सेवाएँ',
      summary:
        'आप अपने राज्य के ई-डिस्ट्रिक्ट पोर्टल या जन सेवा केंद्र से आय, जाति और निवास प्रमाणपत्र बनवा सकते हैं और डिजिलॉकर में सुरक्षित रख सकते हैं।',
      questionPrompt: 'आय, जाति या निवास प्रमाणपत्र कैसे बनवाएँ?',
      estimatedTime: '7–15 दिन में सत्यापन',
      officialPortal: 'services.india.gov.in / digilocker.gov.in',
      helpline: 'तहसील / राज्य ई-डिस्ट्रिक्ट हेल्पडेस्क',
      documentsNeeded: [
        'आधार कार्ड और पासपोर्ट साइज फोटो',
        'आवेदक द्वारा हस्ताक्षरित स्व-प्रमाणित घोषणा पत्र',
        'पते का प्रमाण और आय/परिवार संबंधी दस्तावेज़',
      ],
      steps: [
        {
          title: 'राज्य ई-डिस्ट्रिक्ट पोर्टल या CSC पर जाएँ',
          detail:
            'services.india.gov.in पर अपने राज्य का ई-डिस्ट्रिक्ट लिंक खोजें या नज़दीकी जन सेवा केंद्र (CSC) की मदद लें।',
        },
        {
          title: 'आवेदन फॉर्म भरें और दस्तावेज़ अपलोड करें',
          detail:
            'आय, जाति या निवास प्रमाणपत्र चुनकर सही जानकारी भरें, स्व-घोषणा पत्र अपलोड करें और शुल्क रसीद लें।',
        },
        {
          title: 'डिजिटल हस्ताक्षर वाला प्रमाणपत्र डाउनलोड करें',
          detail:
            'लेखपाल व तहसीलदार की जाँच पूरी होने के बाद QR कोड वाला डिजिटल प्रमाणपत्र डाउनलोड करें।',
        },
        {
          title: 'डिजिलॉकर (DigiLocker) में सुरक्षित रखें',
          detail:
            'digilocker.gov.in पर आधार से लॉग इन करके अपने सभी प्रमाणपत्र और मार्कशीट डिजिटल रूप में संभालें।',
        },
      ],
    },
  },
  {
    id: 'skill-india-education',
    category: 'education',
    keywords: [
      'education',
      'skill',
      'pmkvy',
      'skill india',
      'training',
      'course',
      'diksha',
      'swayam',
      'rte',
      'school admission',
      'free course',
      'कौशल विकास',
      'मुफ्त कोर्स',
      'शिक्षा',
      'स्किल इंडिया',
      'नौकरी प्रशिक्षण',
    ],
    en: {
      title: 'Free Skill Training (PMKVY) & Online Courses (SWAYAM / DIKSHA)',
      categoryLabel: 'Education & Skills',
      summary:
        'Youth and students can enrol in free government-certified vocational training on Skill India Digital and free school or college courses on DIKSHA and SWAYAM.',
      questionPrompt: 'How can I join free skill training or online education courses?',
      estimatedTime: '10 minutes to enrol',
      officialPortal: 'skillindiadigital.gov.in · swayam.gov.in',
      helpline: '088000-55555 (Skill India)',
      documentsNeeded: [
        'Aadhaar card and active mobile number',
        'Educational qualification details (Class 8/10/12)',
        'Bank account details (for eligible stipend-linked training)',
      ],
      steps: [
        {
          title: 'Create your Skill India Digital profile',
          detail:
            'Visit skillindiadigital.gov.in (or download the app), register with your mobile number, and complete Aadhaar e-KYC.',
        },
        {
          title: 'Browse free PMKVY courses & nearby centres',
          detail:
            'Filter courses by interest (IT, healthcare, electrical, retail, solar, tailoring) and locate free training centres in your district.',
        },
        {
          title: 'Use DIKSHA & SWAYAM for school/college study',
          detail:
            'Students can access NCERT/State textbooks and video lessons on diksha.gov.in and free IIT/university courses on swayam.gov.in.',
        },
        {
          title: 'Complete assessment & download certificate',
          detail:
            'Finish your training modules and assessment to receive a QR-verified Skill India or SWAYAM certificate.',
        },
      ],
    },
    hi: {
      title: 'मुफ्त कौशल प्रशिक्षण (PMKVY) और ऑनलाइन शिक्षा (SWAYAM / DIKSHA)',
      categoryLabel: 'शिक्षा और कौशल',
      summary:
        'युवा स्किल इंडिया डिजिटल पर मुफ्त सरकारी कौशल प्रशिक्षण (PMKVY) ले सकते हैं और छात्र DIKSHA व SWAYAM पर मुफ्त स्कूल और कॉलेज कोर्स पढ़ सकते हैं।',
      questionPrompt: 'मुफ्त कौशल प्रशिक्षण या ऑनलाइन पढ़ाई के कोर्स कैसे शुरू करें?',
      estimatedTime: '10 मिनट में पंजीकरण',
      officialPortal: 'skillindiadigital.gov.in · swayam.gov.in',
      helpline: '088000-55555 (स्किल इंडिया)',
      documentsNeeded: [
        'आधार कार्ड और चालू मोबाइल नंबर',
        'पिछली कक्षा की शैक्षणिक जानकारी',
        'बैंक खाता विवरण (लागू प्रशिक्षण योजनाओं के लिए)',
      ],
      steps: [
        {
          title: 'Skill India Digital पर प्रोफाइल बनाएँ',
          detail:
            'skillindiadigital.gov.in पर मोबाइल नंबर से रजिस्टर करें और आधार e-KYC पूरा करें।',
        },
        {
          title: 'नज़दीकी प्रशिक्षण केंद्र और कोर्स चुनें',
          detail:
            'कंप्यूटर, हेल्थकेयर, इलेक्ट्रिशियन, सोलर या सिलाई जैसे क्षेत्रों में मुफ्त PMKVY कोर्स और अपने जिले के केंद्र देखें।',
        },
        {
          title: 'स्कूल और कॉलेज की मुफ्त पढ़ाई के लिए DIKSHA / SWAYAM',
          detail:
            'स्कूली छात्र diksha.gov.in पर किताबें और वीडियो पाठ देख सकते हैं, तथा कॉलेज छात्र swayam.gov.in पर मुफ्त सर्टिफिकेट कोर्स कर सकते हैं।',
        },
        {
          title: 'परीक्षा पूरी कर प्रमाणपत्र प्राप्त करें',
          detail:
            'प्रशिक्षण पूरा होने पर मूल्यांकन पास करें और QR-सत्यापित सरकारी प्रमाणपत्र डाउनलोड करें।',
        },
      ],
    },
  },
];

const STOP_WORDS = new Set([
  'how',
  'to',
  'do',
  'i',
  'can',
  'what',
  'is',
  'the',
  'for',
  'a',
  'an',
  'in',
  'on',
  'of',
  'my',
  'me',
  'get',
  'apply',
  'kaise',
  'kare',
  'kya',
  'hai',
  'mein',
  'ke',
  'liye',
  'कैसे',
  'क्या',
  'है',
  'में',
  'के',
  'लिए',
  'मैं',
  'करें',
  'बताएं',
  'बताओ',
]);

export interface QueryMatchResult {
  matched: boolean;
  guide: ServiceGuide;
  relatedGuides: ServiceGuide[];
}

export function findServiceGuidance(rawQuery: string): QueryMatchResult {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) {
    return {
      matched: false,
      guide: SERVICE_GUIDES[0],
      relatedGuides: SERVICE_GUIDES.slice(1, 4),
    };
  }

  const tokens = normalized
    .replace(/[?.,!।]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));

  const scored = SERVICE_GUIDES.map((guide) => {
    let score = 0;

    for (const kw of guide.keywords) {
      const kwLower = kw.toLowerCase();
      if (normalized.includes(kwLower)) {
        score += kwLower.includes(' ') ? 12 : 7;
      }
      for (const token of tokens) {
        if (kwLower.includes(token) || token.includes(kwLower)) {
          score += 3;
        }
      }
    }

    const searchBlob = `${guide.en.title} ${guide.en.summary} ${guide.hi.title} ${guide.hi.summary}`.toLowerCase();
    for (const token of tokens) {
      if (searchBlob.includes(token)) {
        score += 2;
      }
    }

    return { guide, score };
  }).sort((a, b) => b.score - a.score);

  const top = scored[0];
  const matched = top.score >= 3;

  return {
    matched,
    guide: top.guide,
    relatedGuides: scored.slice(1, 4).map((item) => item.guide),
  };
}
