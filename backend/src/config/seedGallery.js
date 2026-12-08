const canonicalGalleryItems = [
  {
    category: 'setup',
    eventType: 'Setup',
    title: {
      en: 'Royal Buffet Arrangement',
      mr: 'शाही बुफे जेवण व्यवस्था',
    },
    caption: {
      en: 'Grand banquet buffet counter with traditional brass chafing dishes and hygienic presentation.',
      mr: 'पारंपारिक पितळी भांड्यांमध्ये सुसज्ज आणि स्वच्छ पद्धतीने मांडलेला भव्य बुफे काउंटर.',
    },
    altText: {
      en: 'Royal buffet table setup with warm lights and decor',
      mr: 'शाही बुफे टेबल व्यवस्था',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Pune',
    locationLabel: { en: 'Pune', mr: 'पुणे' },
    isFeatured: true,
    isActive: true,
    status: 'published',
    displayOrder: 1,
  },
  {
    category: 'wedding',
    eventType: 'Wedding',
    title: {
      en: 'Traditional Wedding Pangat Feast',
      mr: 'पारंपारिक लग्न पंगत मेजवानी',
    },
    caption: {
      en: 'Authentic Maharashtrian wedding sit-down banquet served with pure ghee and festive delicacies.',
      mr: 'शुद्ध साजूक तूप आणि पारंपारिक पक्वान्नांसह सजलेली अस्सल महाराष्ट्रीयन लग्न पंगत.',
    },
    altText: {
      en: 'Traditional Maharashtrian wedding catering banquet',
      mr: 'लग्न समारंभातील भोजन व्यवस्था',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Kolhapur',
    locationLabel: { en: 'Kolhapur', mr: 'कोल्हापूर' },
    isFeatured: true,
    isActive: true,
    status: 'published',
    displayOrder: 2,
  },
  {
    category: 'food',
    eventType: 'Banquet',
    title: {
      en: 'Authentic Maharashtrian Thali',
      mr: 'अस्सल महाराष्ट्रीयन भोजन थाळी',
    },
    caption: {
      en: 'Festive platter featuring Puran Poli, Katachi Amti, Masale Bhaat, and seasonal delicacies.',
      mr: 'पुरणपोळी, कटाची आमटी, सुवासिक मसाले भात आणि पंचपक्वान्नांनी सजलेली रुचकर थाळी.',
    },
    altText: {
      en: 'Authentic festive Maharashtrian Thali with traditional sweets',
      mr: 'अस्सल महाराष्ट्रीयन जेवण थाळी',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Satara',
    locationLabel: { en: 'Satara', mr: 'सातारा' },
    isFeatured: true,
    isActive: true,
    status: 'published',
    displayOrder: 3,
  },
  {
    category: 'engagement',
    eventType: 'Engagement',
    title: {
      en: 'Engagement Welcome Counter',
      mr: 'साखरपुडा स्वागत काउंटर',
    },
    caption: {
      en: 'Elegant dessert and welcome drink display arranged for a grand ring ceremony.',
      mr: 'साखरपुडा सोहळ्यासाठी सजवलेला आधुनिक वेलकम ड्रिंक्स आणि गोड पदार्थांचा काउंटर.',
    },
    altText: {
      en: 'Engagement welcome reception food setup with flowers',
      mr: 'साखरपुडा रिसेप्शन जेवण मांडणी',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Pune',
    locationLabel: { en: 'Pune', mr: 'पुणे' },
    isFeatured: false,
    isActive: true,
    status: 'published',
    displayOrder: 4,
  },
  {
    category: 'food',
    eventType: 'Food & Sweets',
    title: {
      en: 'Freshly Steamed Ukadiche Modak',
      mr: 'गरमागरम उकडीचे मोदक',
    },
    caption: {
      en: 'Handcrafted rice flour modaks filled with freshly grated coconut, organic jaggery, and pure ghee.',
      mr: 'ताजे खोबरे, गूळ आणि साजूक तुपाची धार असलेले आदिती केटरर्सचे खास उकडीचे मोदक.',
    },
    altText: {
      en: 'Fresh Ukadiche Modak served on banana leaf',
      mr: 'केळीच्या पानावर वाढलेले उकडीचे मोदक',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Pune',
    locationLabel: { en: 'Pune', mr: 'पुणे' },
    isFeatured: true,
    isActive: true,
    status: 'published',
    displayOrder: 5,
  },
  {
    category: 'birthday',
    eventType: 'Birthday',
    title: {
      en: 'Celebration Birthday Snacks Setup',
      mr: 'वाढदिवस स्नॅक्स व चाट व्यवस्था',
    },
    caption: {
      en: 'Colorful finger foods, crispy appetizers, and mocktails prepared for an evening birthday bash.',
      mr: 'वाढदिवसाच्या आनंदासाठी कुरकुरीत स्टार्टर्स, गरमागरम स्नॅक्स आणि मॉकटेल्सची व्यवस्था.',
    },
    altText: {
      en: 'Birthday celebration food table arrangement',
      mr: 'वाढदिवस पार्टी जेवण व्यवस्था',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Pimpri-Chinchwad',
    locationLabel: { en: 'Pimpri-Chinchwad', mr: 'पिंपरी-चिंचवड' },
    isFeatured: false,
    isActive: true,
    status: 'published',
    displayOrder: 6,
  },
  {
    category: 'setup',
    eventType: 'Setup',
    title: {
      en: 'Live Dosa & Tawa Counter',
      mr: 'लाइव्ह डोसा आणि तवा काउंटर',
    },
    caption: {
      en: 'Chefs serving piping hot, crispy dosas and accompaniments live for breakfast and high tea.',
      mr: 'सकाळच्या नाश्त्यासाठी गरमागरम डोसा व चटणी थेट तव्यावरून वाढणारा लाइव्ह काउंटर.',
    },
    altText: {
      en: 'Live south indian breakfast counter at catering event',
      mr: 'लाइव्ह डोसा काउंटर केटरिंग व्यवस्था',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Pune',
    locationLabel: { en: 'Pune', mr: 'पुणे' },
    isFeatured: false,
    isActive: true,
    status: 'published',
    displayOrder: 7,
  },
  {
    category: 'wedding',
    eventType: 'Wedding',
    title: {
      en: 'Grand Reception Dinner Spread',
      mr: 'भव्य रिसेप्शन डिनर मेजवानी',
    },
    caption: {
      en: 'Extensive multi-cuisine wedding reception spread serving thousands of guests seamlessly.',
      mr: 'हजारो पाहुण्यांना वेळेत व आदराने जेवण देणारी भव्य रिसेप्शन डिनर व्यवस्था.',
    },
    altText: {
      en: 'Wedding reception dinner table with lighting and decor',
      mr: 'लग्न रिसेप्शन जेवण व्यवस्था',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Pune',
    locationLabel: { en: 'Pune', mr: 'पुणे' },
    isFeatured: true,
    isActive: true,
    status: 'published',
    displayOrder: 8,
  },
  {
    category: 'food',
    eventType: 'Food & Sweets',
    title: {
      en: 'Golden Kesari Basundi & Jalebi',
      mr: 'केशरी बासुंदी आणि गरमागरम जिलेबी',
    },
    caption: {
      en: 'Slow-simmered rich milk Basundi garnished with saffron, almonds, and pistachios.',
      mr: 'केशर, बदाम, पिस्त्याची सजावट असलेली घट्ट केशरी बासुंदी आणि कुरकुरीत जिलेबी.',
    },
    altText: {
      en: 'Traditional Indian sweet dessert presentation',
      mr: 'पारंपारिक मिठाई आणि गोड पदार्थ',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Pune',
    locationLabel: { en: 'Pune', mr: 'पुणे' },
    isFeatured: false,
    isActive: true,
    status: 'published',
    displayOrder: 9,
  },
  {
    category: 'other',
    eventType: 'Other Events',
    title: {
      en: 'Satyanarayan Pooja Mahaprasad',
      mr: 'सत्यनारायण महापूजा महाप्रसाद',
    },
    caption: {
      en: 'Sacred religious Mahaprasad preparation with pure ghee Sheera, Masale Bhaat, and Alu Vadi.',
      mr: 'धार्मिक कार्यक्रमासाठी साजूक तुपाचा शिरा, मसाले भात आणि अळूवड्यांचा सात्विक महाप्रसाद.',
    },
    altText: {
      en: 'Religious ceremony traditional vegetarian meal',
      mr: 'धार्मिक कार्यक्रमाचा सात्विक महाप्रसाद',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Pune',
    locationLabel: { en: 'Pune', mr: 'पुणे' },
    isFeatured: false,
    isActive: true,
    status: 'published',
    displayOrder: 10,
  },
  {
    category: 'setup',
    eventType: 'Setup',
    title: {
      en: 'Round Table Banquet Dining',
      mr: 'राऊंड टेबल बँक्वेट भोजन व्यवस्था',
    },
    caption: {
      en: 'VIP family dining table setting with personalized table service and immaculate cutlery.',
      mr: 'कुटुंब आणि विशेष पाहुण्यांसाठी आदरातिथ्यासह केलेली राऊंड टेबल भोजन मांडणी.',
    },
    altText: {
      en: 'Round table dining setup for celebration banquet',
      mr: 'राऊंड टेबल डायनिंग व्यवस्था',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Pune',
    locationLabel: { en: 'Pune', mr: 'पुणे' },
    isFeatured: false,
    isActive: true,
    status: 'published',
    displayOrder: 11,
  },
  {
    category: 'food',
    eventType: 'Food & Sweets',
    title: {
      en: 'Crispy Kothimbir Vadi & Appetizers',
      mr: 'खमंग कोथिंबीर वडी व स्टार्टर्स',
    },
    caption: {
      en: 'Traditional Maharashtrian fried snacks served piping hot with mint chutney and curd.',
      mr: 'पुदिना चटणी आणि दह्यासोबत गरमागरम वाढली जाणारी कुरकुरीत खमंग कोथिंबीर वडी.',
    },
    altText: {
      en: 'Crispy fried Indian starters platter',
      mr: 'खमंग स्टार्टर्स व तोंडी लावणी पदार्थ',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80',
      width: 1200,
      height: 800,
    },
    location: 'Pune',
    locationLabel: { en: 'Pune', mr: 'पुणे' },
    isFeatured: false,
    isActive: true,
    status: 'published',
    displayOrder: 12,
  },
];

module.exports = { canonicalGalleryItems };

