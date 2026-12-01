const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');

const Admin = require('../models/Admin');
const Service = require('../models/Service');
const EventType = require('../models/EventType');

const canonicalServices = [
  {
    title: { en: 'Wedding Catering', mr: 'लग्न समारंभ केटरिंग' },
    name: { en: 'Wedding Catering', mr: 'लग्न समारंभ केटरिंग' },
    slug: 'wedding',
    serviceType: 'with_material',
    eventTypeSlug: 'wedding',
    shortDescription: {
      en: 'Plan your wedding food arrangements with catering options suitable for your celebration and guest requirements.',
      mr: 'तुमच्या लग्नसोहळ्यासाठी कार्यक्रम आणि पाहुण्यांच्या गरजेनुसार योग्य केटरिंग व्यवस्थेचे नियोजन करा.',
    },
    description: {
      en: 'Make your wedding celebration special with catering arrangements planned according to your event requirements, guest count, and food preferences. From welcome drinks to authentic Maharashtrian feasts and multi-course dining, we ensure seamless hospitality for you and your guests.',
      mr: 'तुमच्या लग्नसोहळ्यासाठी कार्यक्रमाचे स्वरूप, पाहुण्यांची संख्या आणि खाद्यपदार्थांची पसंती लक्षात घेऊन केटरिंग व्यवस्थेचे नियोजन करा. स्वागत पेयांपासून ते अस्सल महाराष्ट्रीयन जेवण आणि विविध पक्वान्नांपर्यंत आम्ही सर्व पाहुण्यांसाठी उत्तम व्यवस्था करतो.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
      publicId: 'wedding_catering_main',
      altText: { en: 'Wedding catering feast arrangement', mr: 'लग्न समारंभ केटरिंग व्यवस्था' },
      alt: { en: 'Wedding catering feast arrangement', mr: 'लग्न समारंभ केटरिंग व्यवस्था' },
    },
    displayOrder: 1,
    isFeatured: true,
    featured: true,
    status: 'published',
    isActive: true,
    priceDisplay: { enabled: false },
  },
  {
    title: { en: 'Birthday Catering', mr: 'वाढदिवस समारंभ केटरिंग' },
    name: { en: 'Birthday Catering', mr: 'वाढदिवस समारंभ केटरिंग' },
    slug: 'birthday',
    serviceType: 'with_material',
    eventTypeSlug: 'birthday',
    shortDescription: {
      en: 'Arrange food and catering services for birthday celebrations of different sizes.',
      mr: 'लहान किंवा मोठ्या वाढदिवसाच्या कार्यक्रमांसाठी जेवण आणि केटरिंगची व्यवस्था करा.',
    },
    description: {
      en: 'Celebrate birthdays with food arrangements planned according to your guest count, event preferences, and selected menu. Whether it is an intimate kids party, milestone 50th or 75th birthday, or evening family celebration, we deliver fresh, flavorful food that all age groups enjoy.',
      mr: 'पाहुण्यांची संख्या, कार्यक्रमाची गरज आणि निवडलेला मेनू लक्षात घेऊन वाढदिवसासाठी जेवणाची व्यवस्था करा. मुलांच्या वाढदिवसाचा नाश्ता असो किंवा ५० व्या/७५ व्या वाढदिवसाचे कौटुंबिक जेवण, सर्व वयोगटातील पाहुण्यांना आवडेल अशा स्वादिष्ट अन्नाची उत्तम सोय आम्ही करतो.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
      publicId: 'birthday_catering_main',
      altText: { en: 'Birthday party celebration catering', mr: 'वाढदिवस केटरिंग व्यवस्था' },
      alt: { en: 'Birthday party celebration catering', mr: 'वाढदिवस केटरिंग व्यवस्था' },
    },
    displayOrder: 2,
    isFeatured: true,
    featured: true,
    status: 'published',
    isActive: true,
    priceDisplay: { enabled: false },
  },
  {
    title: { en: 'Engagement Catering', mr: 'साखरपुडा समारंभ केटरिंग' },
    name: { en: 'Engagement Catering', mr: 'साखरपुडा समारंभ केटरिंग' },
    slug: 'engagement',
    serviceType: 'with_material',
    eventTypeSlug: 'engagement',
    shortDescription: {
      en: 'Explore catering arrangements for engagement ceremonies and family gatherings.',
      mr: 'साखरपुडा समारंभ आणि कौटुंबिक कार्यक्रमांसाठी केटरिंगची व्यवस्था जाणून घ्या.',
    },
    description: {
      en: 'Plan your engagement celebration with suitable catering arrangements for family members and guests. Celebrate the auspicious union with delicious traditional meals, welcome drinks, and impeccable hospitality suited to family traditions.',
      mr: 'कुटुंबीय आणि पाहुण्यांसाठी योग्य केटरिंग व्यवस्थेसह तुमचा साखरपुडा समारंभ नियोजित करा. दोन्ही परिवारांच्या आनंदाच्या क्षणी पारंपारिक चवदार जेवण, पेय आणि आदरातिथ्य देऊन आम्ही हा दिवस गोड करतो.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
      publicId: 'engagement_catering_main',
      altText: { en: 'Engagement ceremony banquet and catering', mr: 'साखरपुडा केटरिंग व्यवस्था' },
      alt: { en: 'Engagement ceremony banquet and catering', mr: 'साखरपुडा केटरिंग व्यवस्था' },
    },
    displayOrder: 3,
    isFeatured: true,
    featured: true,
    status: 'published',
    isActive: true,
    priceDisplay: { enabled: false },
  },
  {
    title: { en: 'Reception Catering', mr: 'स्वागत समारंभ केटरिंग' },
    name: { en: 'Reception Catering', mr: 'स्वागत समारंभ केटरिंग' },
    slug: 'reception',
    serviceType: 'with_material',
    eventTypeSlug: 'wedding',
    shortDescription: {
      en: 'Plan food arrangements for your reception with suitable menu and catering options.',
      mr: 'तुमच्या स्वागत समारंभासाठी योग्य मेनू आणि केटरिंग पर्यायांसह जेवणाचे नियोजन करा.',
    },
    description: {
      en: 'Arrange food and catering services for your reception according to the event schedule, guest requirements, and selected menu. Featuring elegant buffet layouts, interactive food counters, live hot rotis/naans, and multi-cuisine spreads that leave lasting impressions.',
      mr: 'कार्यक्रमाचे वेळापत्रक, पाहुण्यांची संख्या आणि निवडलेला मेनू लक्षात घेऊन तुमच्या स्वागत समारंभासाठी केटरिंगची व्यवस्था करा. आकर्षक बुफे मांडणी, थेट गरम पोळी-रोटी व स्वादिष्ट पदार्थांच्या विस्तीर्ण निवडीने आम्ही स्वागत समारंभ अविस्मरणीय बनवतो.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80',
      publicId: 'reception_catering_main',
      altText: { en: 'Reception grand buffet dinner catering', mr: 'स्वागत समारंभ बुफे केटरिंग' },
      alt: { en: 'Reception grand buffet dinner catering', mr: 'स्वागत समारंभ बुफे केटरिंग' },
    },
    displayOrder: 4,
    isFeatured: true,
    featured: true,
    status: 'published',
    isActive: true,
    priceDisplay: { enabled: false },
  },
  {
    title: { en: 'Corporate Catering', mr: 'कॉर्पोरेट कार्यक्रम केटरिंग' },
    name: { en: 'Corporate Catering', mr: 'कॉर्पोरेट कार्यक्रम केटरिंग' },
    slug: 'corporate',
    serviceType: 'with_material',
    eventTypeSlug: 'corporate',
    shortDescription: {
      en: 'Explore catering arrangements for business meetings, office events, corporate gatherings, and other professional occasions.',
      mr: 'व्यावसायिक बैठका, ऑफिस कार्यक्रम, कॉर्पोरेट मेळावे आणि इतर व्यावसायिक प्रसंगांसाठी केटरिंग व्यवस्थेची माहिती घ्या.',
    },
    description: {
      en: 'Explore catering arrangements for business meetings, office events, corporate gatherings, and other professional occasions. We offer punctual, clean, and nutritious catering options from executive breakfast spreads to formal lunch buffets.',
      mr: 'व्यावसायिक बैठका, ऑफिस कार्यक्रम, कॉर्पोरेट मेळावे आणि इतर व्यावसायिक प्रसंगांसाठी केटरिंग व्यवस्थेची माहिती घ्या. नाश्त्यापासून ते दुपारच्या फॉर्मल बुफे जेवणापर्यंत वेळेचे काटेकोर पालन आणि स्वच्छतेची पूर्ण खात्री आम्ही देतो.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
      publicId: 'corporate_catering_main',
      altText: { en: 'Corporate event and business lunch catering', mr: 'कॉर्पोरेट कार्यक्रम केटरिंग' },
      alt: { en: 'Corporate event and business lunch catering', mr: 'कॉर्पोरेट कार्यक्रम केटरिंग' },
    },
    displayOrder: 5,
    isFeatured: true,
    featured: true,
    status: 'published',
    isActive: true,
    priceDisplay: { enabled: false },
  },
  {
    title: { en: 'Religious Event Catering', mr: 'धार्मिक कार्यक्रम केटरिंग' },
    name: { en: 'Religious Event Catering', mr: 'धार्मिक कार्यक्रम केटरिंग' },
    slug: 'religious',
    serviceType: 'with_material',
    shortDescription: {
      en: 'Arrange food for religious functions and traditional family occasions according to your preferences and event requirements.',
      mr: 'तुमच्या पसंतीनुसार आणि कार्यक्रमाच्या गरजेनुसार धार्मिक समारंभ व पारंपरिक कौटुंबिक कार्यक्रमांसाठी जेवणाची व्यवस्था करा.',
    },
    description: {
      en: 'Arrange food for religious functions, pujas, satyanarayan ceremonies, and traditional family occasions according to your preferences and event requirements. We prepare pure vegetarian, authentic satvik food with sacred reverence and strict hygiene.',
      mr: 'तुमच्या पसंतीनुसार आणि कार्यक्रमाच्या गरजेनुसार धार्मिक समारंभ, सत्यनारायण पूजा व पारंपरिक कौटुंबिक कार्यक्रमांसाठी जेवणाची व्यवस्था करा. पूर्ण शाकाहारी, सात्त्विक आणि पवित्रतेची पूर्ण काळजी घेऊन आम्ही स्वादिष्ट महाप्रसाद बनवतो.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80',
      publicId: 'religious_catering_main',
      altText: { en: 'Religious ceremony traditional food prasadam catering', mr: 'धार्मिक कार्यक्रम महाप्रसाद केटरिंग' },
      alt: { en: 'Religious ceremony traditional food prasadam catering', mr: 'धार्मिक कार्यक्रम महाप्रसाद केटरिंग' },
    },
    displayOrder: 6,
    isFeatured: true,
    featured: true,
    status: 'published',
    isActive: true,
    priceDisplay: { enabled: false },
  },
  {
    title: { en: 'Family Function Catering', mr: 'कौटुंबिक कार्यक्रम केटरिंग' },
    name: { en: 'Family Function Catering', mr: 'कौटुंबिक कार्यक्रम केटरिंग' },
    slug: 'family-functions',
    serviceType: 'with_material',
    shortDescription: {
      en: 'Plan food arrangements for family gatherings, anniversaries, naming ceremonies, and other special family occasions.',
      mr: 'कौटुंबिक मेळावे, लग्नाचे वाढदिवस, नामकरण समारंभ आणि इतर खास कौटुंबिक कार्यक्रमांसाठी जेवणाचे नियोजन करा.',
    },
    description: {
      en: 'Plan food arrangements for family gatherings, anniversaries, naming ceremonies (Barse), housewarming (Vastu Shanti), and other special family occasions. We bring warmth, authentic home-style flavors, and attentive hospitality so your family can celebrate together.',
      mr: 'कौटुंबिक मेळावे, लग्नाचे वाढदिवस, नामकरण समारंभ (बारसे), वास्तुशांती आणि इतर खास कौटुंबिक कार्यक्रमांसाठी जेवणाचे नियोजन करा. घरगुती चव, आपुलकीचे आदरातिथ्य आणि चोख व्यवस्थेमुळे तुमच्या कुटुंबाचा आनंद द्विगुणीत होतो.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
      publicId: 'family_function_catering_main',
      altText: { en: 'Family function celebration dining', mr: 'कौटुंबिक कार्यक्रम जेवण व्यवस्था' },
      alt: { en: 'Family function celebration dining', mr: 'कौटुंबिक कार्यक्रम जेवण व्यवस्था' },
    },
    displayOrder: 7,
    isFeatured: true,
    featured: true,
    status: 'published',
    isActive: true,
    priceDisplay: { enabled: false },
  },
  {
    title: { en: 'Other Special Events', mr: 'इतर खास कार्यक्रम केटरिंग' },
    name: { en: 'Other Special Events', mr: 'इतर खास कार्यक्रम केटरिंग' },
    slug: 'other',
    serviceType: 'other',
    shortDescription: {
      en: 'Have another event in mind? Contact Aditi Caterers to discuss your event requirements and possible catering arrangements.',
      mr: 'तुमचा वेगळा कार्यक्रम आहे का? तुमच्या कार्यक्रमाच्या गरजा आणि केटरिंगच्या संभाव्य व्यवस्थेबद्दल चर्चा करण्यासाठी अदिती केटरर्सशी संपर्क साधा.',
    },
    description: {
      en: 'Have another event in mind? Contact Aditi Caterers to discuss your event requirements and possible catering arrangements. From sports events, community gatherings, cultural festivals, retirement felicitations to society celebrations, we tailor catering to your unique vision.',
      mr: 'तुमचा वेगळा कार्यक्रम आहे का? तुमच्या कार्यक्रमाच्या गरजा आणि केटरिंगच्या संभाव्य व्यवस्थेबद्दल चर्चा करण्यासाठी अदिती केटरर्सशी संपर्क साधा. सोसायटी स्नेहसंमेलन, सांस्कृतिक कार्यक्रम, निवृत्ती सत्कार किंवा क्रीडा स्पर्धा—प्रत्येक प्रसंगाला साजेसे जेवण आम्ही देतो.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80',
      publicId: 'other_catering_main',
      altText: { en: 'Community and special event catering', mr: 'विशेष व इतर कार्यक्रम केटरिंग' },
      alt: { en: 'Community and special event catering', mr: 'विशेष व इतर कार्यक्रम केटरिंग' },
    },
    displayOrder: 8,
    isFeatured: true,
    featured: true,
    status: 'published',
    isActive: true,
    priceDisplay: { enabled: false },
  },
  {
    title: { en: 'Catering With Material', mr: 'साहित्यासह केटरिंग' },
    name: { en: 'Catering With Material', mr: 'साहित्यासह केटरिंग' },
    slug: 'with-material',
    serviceType: 'with_material',
    shortDescription: {
      en: 'End-to-end catering arrangement with all ingredients, cooking, and hospitality managed by us.',
      mr: 'सर्व दर्जेदार साहित्य आम्ही आणून, ताजे अन्न तयार करून आणि आदरातिथ्याची पूर्ण व्यवस्था केली जाणारी केटरिंग सेवा.',
    },
    description: {
      en: 'Our Catering With Material service is an end-to-end catering solution. From groceries and dairy to spices and execution, we handle everything with the highest standards of hygiene and taste.',
      mr: 'साहित्यासह केटरिंग सेवेमध्ये किराणा मालापासून ते दुग्धजन्य पदार्थ, मसाले आणि वाढपापर्यंत सर्व व्यवस्था आम्ही उत्तम दर्जा आणि स्वच्छतेसह करतो.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80',
      publicId: 'with_material_main',
      altText: { en: 'Catering with material service', mr: 'साहित्यासह केटरिंग व्यवस्था' },
      alt: { en: 'Catering with material service', mr: 'साहित्यासह केटरिंग व्यवस्था' },
    },
    displayOrder: 9,
    isFeatured: true,
    featured: true,
    status: 'published',
    isActive: true,
    priceDisplay: { enabled: false },
  },
  {
    title: { en: 'Catering Without Material', mr: 'साहित्याशिवाय केटरिंग' },
    name: { en: 'Catering Without Material', mr: 'साहित्याशिवाय केटरिंग' },
    slug: 'without-material',
    serviceType: 'without_material',
    shortDescription: {
      en: 'Professional cooking and hospitality service where raw materials are provided by you.',
      mr: 'ग्राहकांनी आमच्या यादीनुसार साहित्य पुरवावे आणि आमची कुशल आचारी टीम चवदार स्वयंपाक व वाढप सेवा पुरवेल.',
    },
    description: {
      en: 'If you prefer sourcing your own raw materials, our skilled chefs and service team ensure authentic preparation and seamless guest management according to your chosen menu.',
      mr: 'जर तुम्ही स्वतः किराणा व साहित्य आणू इच्छित असाल, तर आमचे महाराज आणि वाढपी पथक तुमच्या पसंतीनुसार चवदार जेवण बनवून पाहुण्यांना आदरपूर्वक वाढतात.',
    },
    image: {
      url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
      publicId: 'without_material_main',
      altText: { en: 'Catering without material service', mr: 'साहित्याशिवाय केटरिंग व्यवस्था' },
      alt: { en: 'Catering without material service', mr: 'साहित्याशिवाय केटरिंग व्यवस्था' },
    },
    displayOrder: 10,
    isFeatured: true,
    featured: true,
    status: 'published',
    isActive: true,
    priceDisplay: { enabled: false },
  },
];

const seedCanonicalServices = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      console.error('MONGODB_URI is not set');
      process.exit(1);
    }

    console.log('[SeedServices] Connecting to MongoDB...');
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });

    const primaryAdmin = await Admin.findOne().lean();

    // Clean up temporary test slugs if any
    await Service.deleteMany({ slug: { $in: ['1', 'd'] } });

    // Seed or update each canonical service
    for (const item of canonicalServices) {
      let eventTypeIds = [];
      if (item.eventTypeSlug) {
        const et = await EventType.findOne({ slug: item.eventTypeSlug, deletedAt: null }).lean();
        if (et) {
          eventTypeIds.push(et._id);
        }
      }

      const updateData = {
        title: item.title,
        name: item.name,
        shortDescription: item.shortDescription,
        description: item.description,
        serviceType: item.serviceType,
        eventTypes: eventTypeIds,
        image: item.image,
        displayOrder: item.displayOrder,
        isFeatured: item.isFeatured,
        featured: item.featured,
        status: item.status,
        isActive: item.isActive,
        priceDisplay: item.priceDisplay,
        publishedAt: new Date(),
        updatedBy: primaryAdmin?._id || null,
      };

      await Service.findOneAndUpdate(
        { slug: item.slug },
        {
          $set: updateData,
          $setOnInsert: {
            slug: item.slug,
            createdBy: primaryAdmin?._id || null,
            createdAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );

      console.log(`[SeedServices] Upserted service: ${item.slug} (${item.title.en})`);
    }

    console.log('[SeedServices] All canonical services successfully seeded in MongoDB.');
    process.exit(0);
  } catch (err) {
    console.error('[SeedServices] Error:', err);
    process.exit(1);
  }
};

if (require.main === module) {
  seedCanonicalServices();
}

module.exports = {
  canonicalServices,
  seedCanonicalServices,
};
