const canonicalPackages = [
  {
    slug: 'basic-budget-package',
    category: 'basic',
    packageType: 'with-material',
    name: {
      en: 'Basic Budget Package',
      mr: 'बेसिक बजेट पॅकेज',
    },
    tagline: {
      en: 'Simple & Affordable Catering for 100 People',
      mr: '१०० लोकांसाठी साधी व परवडणारी जेवण व्यवस्था',
    },
    shortDescription: {
      en: 'A simple, affordable 100-person catering menu featuring 1 Bhaji, Rice, and Chapati OR Puri.',
      mr: '१०० लोकांसाठी १ भाजी, भात, आणि पोळी किंवा पुरी या पर्यायांसह साधा व परवडणारा मेनू.',
    },
    description: {
      en: 'The Basic Budget Package is designed as an accessible, cost-effective option for 100 attendees. It includes one freshly prepared vegetable dish (Bhaji), steaming hot rice, and the customer choice of either fresh Chapatis OR crisp Puris. Freshly prepared with verified hygiene standards.',
      mr: 'बेसिक बजेट पॅकेज हे १०० लोकांसाठी अत्यंत परवडणारा व उत्कृष्ट पर्याय आहे. यामध्ये १ चवदार भाजी, वाफाळलेला भात आणि ग्राहकांच्या पसंतीनुसार गरमागरम पोळी किंवा पुरी यापैकी एकाची निवड समाविष्ट आहे. स्वच्छता आणि घरगुती चवीची पूर्ण खात्री.',
    },
    minimumGuests: 100,
    guestCount: {
      min: 100,
      max: 1000,
      fixed: 100,
      label: { en: '100 Guests', mr: '१०० पाहुणे' },
    },
    pricing: {
      amount: 10000,
      currency: 'INR',
      priceType: 'fixed',
    },
    price: {
      amount: 10000,
      currency: 'INR',
      unit: 'fixed',
      guestBase: 100,
      approxPerPerson: 100,
      pricingBasis: 'fixed_package',
      notes: {
        en: 'Proposed price of ₹10,000 is based on 100 guests (~₹100/person).',
        mr: '₹१०,००० चा प्रस्तावित दर १०० पाहुण्यांसाठी आहे (~₹१००/व्यक्ती).',
      },
      showPublicly: true,
    },
    serviceTypes: ['with_material'],
    sampleMenuStructure: [
      {
        category: { en: 'Bhaji (भाजी)', mr: 'भाजी' },
        items: { en: '1 Type (Batata / Mix Veg / Chana)', mr: '१ प्रकार (बटाटा / मिक्स व्हेज / चवळी)' },
        isAlternative: false,
      },
      {
        category: { en: 'Rice (भात)', mr: 'भात' },
        items: { en: '1 Type (Steamed Rice / Plain Rice)', mr: '१ प्रकार (साधा भात)' },
        isAlternative: false,
      },
      {
        category: { en: 'Chapati OR Puri (पोळी किंवा पुरी)', mr: 'पोळी किंवा पुरी' },
        items: { en: 'Choose Any One (पोळी किंवा पुरी यापैकी एक)', mr: 'पोळी किंवा पुरी यापैकी कोणताही एक पर्याय' },
        isAlternative: true,
      },
    ],
    menuHighlights: [
      { en: '1 Type of Vegetable Dish (Bhaji)', mr: '१ प्रकारची भाजी' },
      { en: 'Steamed Rice', mr: 'वाफाळलेला भात' },
      { en: 'Chapati OR Puri (Choose any one)', mr: 'पोळी किंवा पुरी यापैकी एक पर्याय' },
      { en: 'Basic Utensils & Fresh Cooking', mr: 'स्वच्छ स्वयंपाक व आवश्यक भांडी' },
    ],
    inclusions: {
      en: [
        'Food Preparation by Skilled Cooks',
        'Food Ingredients (As Agreed)',
        'Serving Assistance',
      ],
      mr: [
        'अनुभवी स्वयंपाक्यांकडून स्वयंपाक',
        'खाद्यसाहित्य (ठरल्याप्रमाणे)',
        'वाढप मदत',
      ],
    },
    terms: {
      en: 'Proposed price of ₹10,000 is based on 100 guests (~₹100/person). Choice between Chapati OR Puri must be finalized during booking.',
      mr: '₹१०,००० चा प्रस्तावित दर १०० पाहुण्यांसाठी आहे (~₹१००/व्यक्ती). पोळी किंवा पुरी यापैकी एकाची निवड आधी निश्चित करावी लागते.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80',
      alt: { en: 'Basic Budget Catering Feast', mr: 'बेसिक बजेट केटरिंग जेवण' },
    },
    displayOrder: 1,
    isFeatured: true,
    featured: true,
    isActive: true,
    status: 'published',
  },
  {
    slug: 'standard-budget-package',
    category: 'standard',
    packageType: 'with-material',
    name: {
      en: 'Standard Budget Package',
      mr: 'स्टँडर्ड बजेट पॅकेज',
    },
    tagline: {
      en: 'Wholesome Multi-Course Feast for 100 People',
      mr: '१०० लोकांसाठी परिपूर्ण पारंपारिक मेजवानी',
    },
    shortDescription: {
      en: 'A balanced 100-person feast with 2 Bhajis, Dal/Amti, Rice, Chapati OR Puri, Koshimbir, Pickle & 1 Sweet.',
      mr: '१०० लोकांसाठी २ भाज्या, डाळ/आमटी, भात, पोळी किंवा पुरी, कोशिंबीर, लोणचे आणि १ गोड पदार्थ.',
    },
    description: {
      en: 'The Standard Budget Package delivers a rich, wholesome meal experience for 100 guests. It expands the menu to 2 vegetable dishes, comforting Dal or traditional Amti, rice, salad/koshimbir, pickle, delicious celebration sweet, and choice of Chapati OR Puri.',
      mr: 'स्टँडर्ड बजेट पॅकेजमध्ये १०० पाहुण्यांसाठी उत्तम आणि तृप्त करणारे भोजन दिले जाते. यामध्ये २ प्रकारच्या भाज्या, चवदार आमटी/डाळ, भात, पोळी किंवा पुरी, कोशिंबीर, लोणचे आणि खास मिठाईचा समावेश आहे.',
    },
    minimumGuests: 100,
    guestCount: {
      min: 100,
      max: 1000,
      fixed: 100,
      label: { en: '100 Guests', mr: '१०० पाहुणे' },
    },
    pricing: {
      amount: 20000,
      currency: 'INR',
      priceType: 'fixed',
    },
    price: {
      amount: 20000,
      currency: 'INR',
      unit: 'fixed',
      guestBase: 100,
      approxPerPerson: 200,
      pricingBasis: 'fixed_package',
      notes: {
        en: 'Proposed price of ₹20,000 is calculated for 100 people (~₹200/person).',
        mr: '₹२०,००० चा प्रस्तावित दर १०० पाहुण्यांसाठी आहे (~₹२००/व्यक्ती).',
      },
      showPublicly: true,
    },
    serviceTypes: ['with_material'],
    sampleMenuStructure: [
      {
        category: { en: 'Bhaji (भाजी)', mr: 'भाज्या' },
        items: { en: '2 Types (e.g., Sukhi Bhaji & Rassa Bhaji)', mr: '२ प्रकार (सुकी भाजी व रस्सा भाजी)' },
        isAlternative: false,
      },
      {
        category: { en: 'Dal / Amti (डाळ / आमटी)', mr: 'डाळ / आमटी' },
        items: { en: '1 Type (Maharashtrian Amti / Varan / Dal Tadka)', mr: '१ प्रकार (अस्सल आमटी / वरण)' },
        isAlternative: false,
      },
      {
        category: { en: 'Rice (भात)', mr: 'भात' },
        items: { en: '1 Type (Steamed Rice / Jeera Rice)', mr: '१ प्रकार (भात / जिरा राईस)' },
        isAlternative: false,
      },
      {
        category: { en: 'Chapati OR Puri (पोळी किंवा पुरी)', mr: 'पोळी किंवा पुरी' },
        items: { en: 'Choose Any One (पोळी किंवा पुरी यापैकी एक)', mr: 'पोळी किंवा पुरी यापैकी कोणताही एक पर्याय' },
        isAlternative: true,
      },
      {
        category: { en: 'Salad / Koshimbir (कोशिंबीर)', mr: 'कोशिंबीर' },
        items: { en: '1 Type (Kakdi / Tomato Koshimbir)', mr: '१ प्रकारची खमंग कोशिंबीर' },
        isAlternative: false,
      },
      {
        category: { en: 'Pickle (लोणचे)', mr: 'लोणचे' },
        items: { en: 'Included (Mango / Mixed Pickle)', mr: 'पारंपारिक लोणचे समाविष्ट' },
        isAlternative: false,
      },
      {
        category: { en: 'Sweet (गोड पदार्थ)', mr: 'गोड पदार्थ' },
        items: { en: '1 Type (Gulab Jamun / Jalebi / Sheera)', mr: '१ प्रकारचा गोड पदार्थ (गुलाबजाम/जिलेबी/शिरा)' },
        isAlternative: false,
      },
    ],
    menuHighlights: [
      { en: '2 Types of Vegetables (Sukhi & Gravy)', mr: '२ प्रकारच्या भाज्या (सुकी व रस्सा)' },
      { en: '1 Traditional Dal or Maharashtrian Amti', mr: '१ चवदार आमटी किंवा डाळ' },
      { en: 'Steamed Rice', mr: 'भात' },
      { en: 'Chapati OR Puri (Choose any one)', mr: 'पोळी किंवा पुरी यापैकी एक पर्याय' },
      { en: 'Fresh Koshimbir & Traditional Pickle', mr: 'ताजी कोशिंबीर व लोणचे' },
      { en: '1 Celebration Sweet (Gulab Jamun / Jalebi)', mr: '१ गोड पदार्थ (गुलाबजाम / जिलेबी)' },
    ],
    inclusions: {
      en: [
        'Full Chef & Helper Team',
        'Agreed Food Ingredients',
        'Buffet Counter Setup & Staff',
      ],
      mr: [
        'मुख्य महाराज व मदतनीस',
        'सर्व ठरलेले खाद्यसाहित्य',
        'बुफे काउंटर मांडणी व वाढपी',
      ],
    },
    terms: {
      en: 'Proposed price of ₹20,000 is calculated for 100 people (~₹200/person). Choice of Chapati OR Puri and specific sweet must be confirmed prior to event date.',
      mr: '₹२०,००० चा प्रस्तावित दर १०० पाहुण्यांसाठी आहे (~₹२००/व्यक्ती). पोळी किंवा पुरी आणि गोड पदार्थाची निवड पूर्वचर्चेत निश्चित करावी लागते.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80',
      alt: { en: 'Standard Budget Catering Feast', mr: 'स्टँडर्ड बजेट केटरिंग जेवण' },
    },
    displayOrder: 2,
    isFeatured: true,
    featured: true,
    isActive: true,
    status: 'published',
  },
  {
    slug: 'premium-budget-package',
    category: 'premium',
    packageType: 'with-material',
    name: {
      en: 'Premium Budget Package',
      mr: 'प्रीमियम बजेट पॅकेज',
    },
    tagline: {
      en: 'Grand Festive Spread with Both Chapati & Puri for 100 People',
      mr: '१०० लोकांसाठी पोळी व पुरी दोन्हीसह भव्य पक्वान्न मेजवानी',
    },
    shortDescription: {
      en: 'A grand feast featuring 1 Starter, 2 Bhajis (Special Paneer + Regular), Dal, Rice/Pulao, Both Chapati & Puri, Koshimbir, Papad & Dessert.',
      mr: '१०० लोकांसाठी १ स्टार्टर, २ भाज्या (स्पेशल + साधी), डाळ, भात/पुलाव, पोळी आणि पुरी दोन्ही, कोशिंबीर, पापड व गोड पदार्थ.',
    },
    description: {
      en: 'The Premium Budget Package is our most popular celebratory offering for 100 guests. Featuring hot appetizers, a special Paneer or festive preparation, a traditional seasonal vegetable, Amti, fragrant Pulao or Rice, both Chapatis and Puris together, crispy papad, salad, and a signature traditional dessert.',
      mr: 'प्रीमियम बजेट पॅकेज हे १०० लोकांसाठी अत्यंत लोकप्रिय मंगल पॅकेज आहे. यामध्ये खमंग स्टार्टर्स, स्पेशल पनीर किंवा सणाची भाजी, पारंपारिक भाजी, आमटी, पुलाव किंवा भात, पोळी आणि पुरी दोन्ही, कुरकुरीत पापड, कोशिंबीर आणि अस्सल गोड पक्वान्न दिले जाते.',
    },
    minimumGuests: 100,
    guestCount: {
      min: 100,
      max: 1000,
      fixed: 100,
      label: { en: '100 Guests', mr: '१०० पाहुणे' },
    },
    pricing: {
      amount: 30000,
      currency: 'INR',
      priceType: 'fixed',
    },
    price: {
      amount: 30000,
      currency: 'INR',
      unit: 'fixed',
      guestBase: 100,
      approxPerPerson: 300,
      pricingBasis: 'fixed_package',
      notes: {
        en: 'Proposed price of ₹30,000 is based on 100 people (~₹300/person).',
        mr: '₹३०,००० चा प्रस्तावित दर १०० पाहुण्यांसाठी आहे (~₹३००/व्यक्ती).',
      },
      showPublicly: true,
    },
    serviceTypes: ['with_material'],
    sampleMenuStructure: [
      {
        category: { en: 'Starter (स्टार्टर)', mr: 'स्टार्टर' },
        items: { en: '1 Type (Veg Cutlet / Kothimbir Vadi / Samosa)', mr: '१ प्रकार (कोथिंबीर वडी / कटलेट / समोसा)' },
        isAlternative: false,
      },
      {
        category: { en: 'Special Bhaji (स्पेशल भाजी)', mr: 'स्पेशल भाजी' },
        items: { en: '1 Type (Paneer Masala / Veg Kolhapuri / Kaju Curry)', mr: '१ स्पेशल भाजी (पनीर मसाला / व्हेज कोल्हापुरी)' },
        isAlternative: false,
      },
      {
        category: { en: 'Regular Bhaji (साधी भाजी)', mr: 'साधी भाजी' },
        items: { en: '1 Type (Batata Bhaji / Chana / Bhendi Masala)', mr: '१ साधी भाजी (बटाटा भाजी / भेंडी / चवळी)' },
        isAlternative: false,
      },
      {
        category: { en: 'Dal / Amti (डाळ / आमटी)', mr: 'डाळ / आमटी' },
        items: { en: '1 Type (Katachi Amti / Dal Tadka)', mr: '१ प्रकारची आमटी किंवा डाळ' },
        isAlternative: false,
      },
      {
        category: { en: 'Rice OR Pulao (भात किंवा पुलाव)', mr: 'भात किंवा पुलाव' },
        items: { en: 'Choose Any One (Steamed Rice or Veg Pulao)', mr: 'भात किंवा पुलाव यापैकी एक पर्याय' },
        isAlternative: true,
      },
      {
        category: { en: 'Chapati (पोळी)', mr: 'पोळी' },
        items: { en: 'Included (Fresh Hot Chapatis)', mr: 'गरमागरम पोळ्या समाविष्ट' },
        isAlternative: false,
      },
      {
        category: { en: 'Puri (पुरी)', mr: 'पुरी' },
        items: { en: 'Included (Crisp Puris)', mr: 'खुसखुशीत पुऱ्या समाविष्ट' },
        isAlternative: false,
      },
      {
        category: { en: 'Salad / Koshimbir (कोशिंबीर)', mr: 'कोशिंबीर' },
        items: { en: '1 Type (Koshimbir / Cucumber Salad)', mr: '१ प्रकारची कोशिंबीर' },
        isAlternative: false,
      },
      {
        category: { en: 'Papad (पापड)', mr: 'पापड' },
        items: { en: 'Included (Udad Papad / Kurdaya)', mr: 'पापड व कुरडई समाविष्ट' },
        isAlternative: false,
      },
      {
        category: { en: 'Sweet / Dessert (गोड पदार्थ)', mr: 'गोड पदार्थ' },
        items: { en: '1 Type (Shrikhand / Basundi / Gulab Jamun)', mr: '१ खास गोड पदार्थ (श्रीखंड / बासुंदी / गुलाबजाम)' },
        isAlternative: false,
      },
    ],
    menuHighlights: [
      { en: '1 Crispy Starter (Kothimbir Vadi / Cutlet)', mr: '१ खमंग स्टार्टर (कोथिंबीर वडी / कटलेट)' },
      { en: '1 Special Paneer Bhaji + 1 Regular Seasonal Bhaji', mr: '१ स्पेशल पनीर भाजी + १ साधी भाजी' },
      { en: 'Fragrant Rice OR Veg Pulao', mr: 'सुवासिक भात किंवा व्हेज पुलाव' },
      { en: 'Both Hot Chapati AND Crisp Puri Included', mr: 'पोळी आणि पुरी दोन्ही समाविष्ट' },
      { en: 'Papad, Koshimbir, Pickle & Accompaniments', mr: 'पापड, कोशिंबीर, लोणचे' },
      { en: '1 Signature Sweet (Shrikhand / Basundi / Jamun)', mr: '१ खास गोड पदार्थ (श्रीखंड / बासुंदी / गुलाबजाम)' },
    ],
    inclusions: {
      en: [
        'Experienced Master Cook & Staff',
        'All Agreed Premium Materials',
        'Uniformed Serving Staff & Buffet Setup',
      ],
      mr: [
        'अनुभवी मुख्य आचारी व पूर्ण पथक',
        'सर्व ठरलेले दर्जेदार खाद्यसाहित्य',
        'गणवेशातील वाढपी व बुफे मांडणी',
      ],
    },
    terms: {
      en: 'Proposed price of ₹30,000 is based on 100 people (~₹300/person). Includes both Chapati and Puri.',
      mr: '₹३०,००० चा प्रस्तावित दर १०० पाहुण्यांसाठी आहे (~₹३००/व्यक्ती). पोळी व पुरी दोन्ही समाविष्ट.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
      alt: { en: 'Premium Budget Festive Feast', mr: 'प्रीमियम बजेट सण मेजवानी' },
    },
    displayOrder: 3,
    isFeatured: true,
    featured: true,
    isActive: true,
    status: 'published',
  },
  {
    slug: 'luxury-custom-package',
    category: 'luxury',
    packageType: 'custom',
    name: {
      en: 'Luxury / Customized Package',
      mr: 'लक्झरी / कस्टमाइज्ड पॅकेज',
    },
    tagline: {
      en: 'Bespoke Multi-Cuisine Banquet Tailored to Your Vision',
      mr: 'तुमच्या संकल्पनेनुसार भव्य व शाही मेजवानी',
    },
    shortDescription: {
      en: 'A bespoke royal banquet with welcome drinks, live counters, multi-course dishes, paneer specialties, assorted breads, and luxury desserts.',
      mr: 'स्वागत पेये, थेट स्टॉल्स, पनीर स्पेशल, विविध मुख्य पदार्थ, रोट्या आणि आईस्क्रीमसह शाही भोजन व्यवस्था.',
    },
    description: {
      en: 'Our Luxury & Customized Package provides an elite hospitality experience with zero constraints. Choose welcome mocktails, live chaat stalls, rich multi-cuisine main courses (Paneer, Kofta, Dal Makhani, Biryani), freshly made tandoor/hot tawa breads, traditional sweets, and ice cream counters.',
      mr: 'लक्झरी व कस्टमाइज्ड पॅकेजमध्ये कोणत्याही मर्यादेशिवाय शाही व्यवस्था दिली जाते. वेलकम ड्रिंक्स, थेट चाट स्टॉल्स, पनीर व कोफ्ता स्पेशल भाज्या, बिर्याणी, गरमागरम पोळी/नान/भाकरी, अस्सल मिठाया आणि आईस्क्रीम काउंटर यासह सर्व व्यवस्था तुमच्या आवडीनुसार कस्टमाइज केली जाते.',
    },
    minimumGuests: 50,
    guestCount: {
      min: 50,
      max: 2000,
      fixed: 100,
      label: { en: '50 to 1000+ Guests', mr: '५० ते १०००+ पाहुणे' },
    },
    pricing: {
      amount: undefined,
      currency: 'INR',
      priceType: 'indicative',
    },
    price: {
      amount: undefined,
      currency: 'INR',
      unit: 'custom-quote',
      guestBase: 100,
      pricingBasis: 'custom_quote',
      notes: {
        en: 'Price on Request. Custom quotation prepared based on guest count and menu.',
        mr: 'किंमत चौकशीनुसार. पाहुण्यांची संख्या व मेनूवरून अचूक कोटेशन.',
      },
      showPublicly: true,
    },
    serviceTypes: ['with_material', 'without_material'],
    sampleMenuStructure: [
      {
        category: { en: 'Welcome Drinks (स्वागत पेय)', mr: 'स्वागत पेय' },
        items: { en: 'Mocktails, Fresh Fruit Juice, Sharbat', mr: 'मॉकटेल्स, ताजी सरबते व फ्रूट ज्यूस' },
        isAlternative: false,
      },
      {
        category: { en: 'Multiple Starters (विविध स्टार्टर)', mr: 'विविध स्टार्टर्स' },
        items: { en: '2-3 Hot Appetizers (Paneer Tikka, Crispy Rolls, Hara Bhara Kabab)', mr: '२-३ खमंग स्टार्टर्स (पनीर टिक्का, रोल्स, कबाब)' },
        isAlternative: false,
      },
      {
        category: { en: 'Special Bhaji & Curries (स्पेशल भाज्या)', mr: 'स्पेशल भाज्या' },
        items: { en: 'Paneer Butter Masala, Veg Kofta, Kolhapuri Dum Aloo', mr: 'पनीर बटर मसाला, कोफ्ता, दम आलू' },
        isAlternative: false,
      },
      {
        category: { en: 'Dal & Rice Specialties (डाळ व भात)', mr: 'डाळ व भात' },
        items: { en: 'Dal Makhani / Tadka with Shahi Veg Biryani & Jeera Rice', mr: 'शाही व्हेज बिर्याणी, पुलाव, दाल मखनी' },
        isAlternative: false,
      },
      {
        category: { en: 'Assorted Breads (पोळी / पुरी / रोटी)', mr: 'रोट्या व पुऱ्या' },
        items: { en: 'Chapati, Puri, Butter Naan, Jowar/Bajra Bhakri', mr: 'पोळी, पुरी, बटर नान, भाकरी' },
        isAlternative: false,
      },
      {
        category: { en: 'Salads & Accompaniments (कोशिंबीर व तोंडी लावणी)', mr: 'कोशिंबीर व तोंडी लावणी' },
        items: { en: 'Green Salad, Boondi Raita, Papad, Chutney, Pickles', mr: 'ग्रीन सॅलड, रायता, पापड, चटण्या व लोणचे' },
        isAlternative: false,
      },
      {
        category: { en: 'Multiple Sweets & Ice Cream (मिठाया व आईस्क्रीम)', mr: 'मिठाया व आईस्क्रीम' },
        items: { en: 'Shrikhand/Basundi + Hot Gulab Jamun + Ice Cream', mr: 'श्रीखंड/बासुंदी + गरम गुलाबजाम + आईस्क्रीम' },
        isAlternative: false,
      },
    ],
    menuHighlights: [
      { en: 'Welcome Drinks & Mocktails Station', mr: 'स्वागत पेय व मॉकटेल्स काउंटर' },
      { en: 'Multiple Live Starters & Chaat Options', mr: '२-३ थेट स्टार्टर्स व चाट' },
      { en: 'Royal Multi-Cuisine Main Course (Paneer & Regional Specials)', mr: 'शाही पनीर व पारंपारिक मुख्य जेवण' },
      { en: 'Assorted Breads: Chapati, Puri, Naan or Bhakri', mr: 'पोळी, पुरी, नान व भाकरी' },
      { en: 'Multiple Sweets + Premium Ice Cream', mr: '२ खास मिठाया व आईस्क्रीम' },
    ],
    inclusions: {
      en: [
        'Executive Catering Coordinator',
        'Live Stalls & Specialized Cooking Counters',
        'Uniformed Elite Serving Team',
      ],
      mr: [
        'स्वतंत्र केटरिंग समन्वयक',
        'थेट स्टॉल्स व खास काउंटर्स',
        'गणवेशातील प्रशिक्षित वाढपी',
      ],
    },
    terms: {
      en: 'Price on Request. Custom quotation is prepared following consultation regarding total guest count, preferred courses, and venue facilities.',
      mr: 'किंमत चौकशीनुसार. पाहुण्यांची संख्या, मेनू आणि जागेच्या स्वरूपानुसार सविस्तर चर्चा करून अचूक कोटेशन दिले जाते.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
      alt: { en: 'Luxury Royal Catering Banquet', mr: 'शाही लक्झरी केटरिंग मेजवानी' },
    },
    displayOrder: 4,
    isFeatured: true,
    featured: true,
    isActive: true,
    status: 'published',
  },
  {
    slug: 'with-material',
    category: 'with-material',
    packageType: 'with-material',
    name: {
      en: 'With Material Catering Model',
      mr: 'साहित्यांसह केटरिंग मॉडेल',
    },
    tagline: {
      en: 'All-Inclusive Material, Cooking & Hospitality',
      mr: 'संपूर्ण साहित्य, स्वयंपाक व वाढप सेवा',
    },
    shortDescription: {
      en: 'A comprehensive catering arrangement where food ingredients and agreed materials are arranged as part of the service.',
      mr: 'या पर्यायामध्ये ठरल्याप्रमाणे खाद्यपदार्थांचे साहित्य आणि आवश्यक वस्तूंची व्यवस्था केटरिंग सेवेमध्ये समाविष्ट केली जाते.',
    },
    description: {
      en: 'With Material Catering provides a completely hands-off experience for the host. Our team arranges all agreed groceries, vegetables, dairy, and spices according to the chosen menu, providing hygienic on-site cooking and polite dining service.',
      mr: 'साहित्यांसह केटरिंगमध्ये यजमानांना कोणताही त्रास न होता संपूर्ण व्यवस्था आमची टीम सांभाळते. किराणा, भाज्या व सर्व खाद्यसाहित्य आम्ही उपलब्ध करून देतो आणि उत्तम स्वयंपाक व आदरातिथ्य करतो.',
    },
    minimumGuests: 50,
    guestCount: { min: 50, max: 2000, fixed: 100 },
    price: { amount: undefined, currency: 'INR', unit: 'custom-quote', pricingBasis: 'custom_quote', showPublicly: true },
    serviceTypes: ['with_material'],
    sampleMenuStructure: [],
    menuHighlights: [
      { en: 'All Raw Food Materials & Groceries Arranged', mr: 'सर्व कच्चा माल व किराणा आम्ही आणतो' },
      { en: 'Fresh On-Site Cooking by Master Cooks', mr: 'अनुभवी आचाऱ्यांकडून ताजा स्वयंपाक' },
      { en: 'Courteous Uniformed Serving Staff', mr: 'प्रशिक्षित व नम्र वाढपी व्यवस्था' },
      { en: 'Buffet Stations & Utensil Setup Included', mr: 'बुफे काउंटर व स्वयंपाकाची भांडी' },
    ],
    inclusions: {
      en: ['Food Ingredients & Materials', 'Cooking Team', 'Serving Staff'],
      mr: ['खाद्यपदार्थांचे सर्व साहित्य', 'स्वयंपाकी पथक', 'वाढपी सेवा'],
    },
    terms: {
      en: 'Inclusion boundaries and quotation are confirmed transparently prior to event booking.',
      mr: 'बुकिंग करण्यापूर्वी सर्व अटी व कोटेशन स्पष्टपणे ठरवले जातात.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80',
      alt: { en: 'With Material Catering Feast', mr: 'साहित्यांसह केटरिंग' },
    },
    displayOrder: 5,
    isFeatured: true,
    featured: true,
    isActive: true,
    status: 'published',
  },
  {
    slug: 'without-material',
    category: 'without-material',
    packageType: 'without-material',
    name: {
      en: 'Without Material Catering Model',
      mr: 'साहित्याशिवाय केटरिंग मॉडेल',
    },
    tagline: {
      en: 'Expert Cooking & Serving Using Host Materials',
      mr: 'यजमानांच्या साहित्यातून तज्ज्ञ स्वयंपाक व सेवा',
    },
    shortDescription: {
      en: 'A catering arrangement where the customer arranges materials using our recipe list, and our team handles the cooking and service.',
      mr: 'ग्राहकांनी आमच्या यादीनुसार साहित्य आणून द्यायचे असते आणि आमचे आचारी केवळ स्वयंपाक व वाढपाची जबाबदारी सांभाळतात.',
    },
    description: {
      en: 'Without Material Catering is designed for hosts who prefer to purchase grocery, vegetables, and cooking materials directly. Aditi Caterers provides an itemized grocery measurement list and dispatches experienced master cooks and serving staff to manage cooking and hospitality.',
      mr: 'साहित्याशिवाय केटरिंग हा पर्याय अशा ग्राहकांसाठी आहे ज्यांना किराणा स्वतः आणायचा असतो. आम्ही आवश्यक साहित्याची अचूक यादी देतो आणि आमचे महाराज चविष्ट स्वयंपाक करून वाढप करतात.',
    },
    minimumGuests: 30,
    guestCount: { min: 30, max: 2000, fixed: 100 },
    price: { amount: undefined, currency: 'INR', unit: 'custom-quote', pricingBasis: 'custom_quote', showPublicly: true },
    serviceTypes: ['without_material'],
    sampleMenuStructure: [],
    menuHighlights: [
      { en: 'Accurate Ingredient Quantity List Provided', mr: 'किराणा व साहित्याची अचूक यादी' },
      { en: 'Skilled Master Cooks (Maharaj & Helpers)', mr: 'तज्ज्ञ महाराज व स्वयंपाकी' },
      { en: 'Traditional Pangat or Buffet Serving Staff', mr: 'पंगत किंवा बुफेसाठी वाढपी' },
      { en: 'Hygienic Cooking Using Host Raw Materials', mr: 'यजमानांच्या साहित्यातून स्वच्छ स्वयंपाक' },
    ],
    inclusions: {
      en: ['Ingredient Quantity Measurement', 'Expert Cooking Team', 'Serving Staff'],
      mr: ['साहित्याचे अचूक प्रमाण व यादी', 'तज्ज्ञ स्वयंपाकी', 'वाढपी सेवा'],
    },
    terms: {
      en: 'Raw materials must be available on-site before cooking start time. Kitchen water and gas access are coordinated with the venue.',
      mr: 'स्वयंपाकापूर्वी सर्व साहित्य हॉलवर उपलब्ध असणे आवश्यक आहे. पाणी व गॅसची व्यवस्था हॉलच्या नियमांनुसार केली जाते.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80',
      alt: { en: 'Without Material Catering Feast', mr: 'साहित्याशिवाय केटरिंग' },
    },
    displayOrder: 6,
    isFeatured: true,
    featured: true,
    isActive: true,
    status: 'published',
  },
  {
    slug: 'custom-catering',
    category: 'custom',
    packageType: 'custom',
    name: {
      en: 'Custom Catering Package',
      mr: 'कस्टम केटरिंग पॅकेज',
    },
    tagline: {
      en: 'Tailored Menu & Scale for Any Occasion',
      mr: 'तुमच्या गरजेनुसार सानुकूल मेनू नियोजन',
    },
    shortDescription: {
      en: 'Discuss your event requirements with our team to plan a customized catering arrangement tailored to your scale and preferences.',
      mr: 'तुमच्या कार्यक्रमाच्या गरजेनुसार योग्य मेनू आणि केटरिंगची व्यवस्था ठरवण्यासाठी आमच्या टीमशी चर्चा करा.',
    },
    description: {
      en: 'Every event is unique. Our Custom Catering Package gives you complete freedom to tailor food items, dining styles (seated pangat, modern buffet, or live food stations), multiple meal timelines, and sourcing models.',
      mr: 'प्रत्येक कार्यक्रम खास असतो. कस्टम केटरिंग पॅकेजमुळे तुम्हाला मेनू, जेवणाची पद्धत (पंगत, बुफे किंवा थेट स्टॉल्स), वेळापत्रक आणि साहित्याची पद्धत निवडण्याचे पूर्ण स्वातंत्र्य मिळते.',
    },
    minimumGuests: 25,
    guestCount: { min: 25, max: 5000, fixed: 100 },
    price: { amount: undefined, currency: 'INR', unit: 'custom-quote', pricingBasis: 'custom_quote', showPublicly: true },
    serviceTypes: ['with_material', 'without_material'],
    sampleMenuStructure: [],
    menuHighlights: [
      { en: 'Tailored Multi-Course Menu Design', mr: 'मागणीनुसार मेनूची रचना' },
      { en: 'Flexible Material Sourcing Options', mr: 'साहित्याची लवचिक निवड' },
      { en: 'Live Stalls: Chaat, Dosa, Jalebi, Mocktails', mr: 'थेट स्टॉल्स: चाट, डोसा, जिलेबी' },
      { en: 'Transparent Itemized Quotation', mr: 'पारदर्शक आणि तपशीलवार कोटेशन' },
    ],
    inclusions: {
      en: ['Personalized Menu Design', 'Direct Catering Coordination'],
      mr: ['वैयक्तिक मेनू आखणी', 'थेट केटरिंग समन्वय'],
    },
    terms: {
      en: 'Quotation and feasibility are shared following discussion of guest count, venue, and requested menu items.',
      mr: 'पाहुण्यांची संख्या आणि मेनूच्या सविस्तर चर्चेनंतर कोटेशन दिले जाते.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
      alt: { en: 'Custom Catering Planning', mr: 'कस्टम केटरिंग' },
    },
    displayOrder: 7,
    isFeatured: true,
    featured: true,
    isActive: true,
    status: 'published',
  },
];

module.exports = { canonicalPackages };
