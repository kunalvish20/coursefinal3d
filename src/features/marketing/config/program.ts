import { DEVICE_PRODUCTS_IMAGE } from './assets';
const httpsUrl = (value: string | undefined) => { try { const url = new URL(value || ''); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; } };
export const INTRO_VIDEO_URL = httpsUrl(import.meta.env.VITE_INTRO_VIDEO_URL);

export const course = {
  brand: '3D Printing Millionaire',
  hero: { headline: 'Build Your Own 3D Printing Business From Home.', description: "A practical, step-by-step masterclass to help you start your own product manufacturing business using 3D printing, even if you're a complete beginner.", cta: 'Start Your 3D Printing Business' },
  transformation: {
    heading: 'From a complete beginner to starting your own 3D printing business.',
    before: ['No idea where to start a 3D printing business', 'Confused about which 3D printer to buy', "Don't know what products to manufacture and sell", 'No knowledge of pricing or calculating profit', "Don't know how to find your first customers", 'Unsure how to turn 3D printing into a real business'],
    after: ['A clear business model and profitable niche to pursue', 'Know exactly which machine and filament to choose', 'Create your first 3D printed product', 'A pricing formula to calculate costs and profit', 'A proven playbook to find your first 100 customers', 'A step-by-step 30-day roadmap to work towards ₹1 lakh/month in sales'],
    disclaimer: 'The course provides practical knowledge, tools and an actionable business roadmap. Revenue and business results depend on individual execution, investment, market demand and other factors. No income is guaranteed.'
  },
  opportunities: {
    heading: 'See What You Can Build With 3D Printing', description: 'Unlock four different business opportunities with just one 3D printer. Pick your favourite or explore them all.', cta: 'Explore Your Business Opportunity',
    items: [
      ['01', 'Your Own D2C Brand', 'D2C & Consumer Products', 'Create your own consumer brand across a variety of product categories.', DEVICE_PRODUCTS_IMAGE],
      ['02', 'Personalized & B2B Corporate Gifting', 'Gifting & Corporate', "Custom products for individuals and big companies, made and delivered with 3D printing.", '/images/audience-entrepreneurs.webp'],
      ['03', 'Contract Manufacturing', 'Print-as-a-Service', "Print-as-a-Service: print other people's products with 3D printing.", '/images/manufacturing-studio.webp'],
      ['04', 'Prototyping & Product Development', 'Engineering & Development', 'The alternative to moulding, and the first step for any company building its own product.', '/images/learning-cad.webp'],
    ]
  },
  pillars: {
    heading: 'The 5 Pillars Of Building A 3D Printing Business', description: "From choosing your first machine to scaling your business, this is the step-by-step path we'll take you through.",
    items: [
      ['Machines, Filament & Tools', 'Find the right machine, filaments and accessories for your budget and business, and get your first manufacturing setup ready.'],
      ['Product Research', 'Spot gaps and opportunities in the market, understand what customers want, and pick the right products to sell.'],
      ['Product Development', 'Turn your ideas into real products using AI and ready-made design libraries, and make them ready to sell.'],
      ['Customer Acquisition', "Making products isn't enough. Learn marketing, branding and how to get a steady flow of customers."],
      ['Business Scaling', 'Start with one machine, then grow your capacity, automate your operations and build a business that scales.'],
    ]
  },
  practical: { heading: 'Practical, Business-First Learning.', description: 'No technical jargon or theory. Just live demos, pricing formulas, and actionable steps.' },
  founderStory: {
    heading: 'My Journey: From 1 Printer To A ₹2 Crore Brand.',
    description: 'I bought my first 3D printer just for fun. Within a year, we built a ₹2 crore yearly revenue brand, with zero outside funding. Every rupee came from the business itself.',
    points: ['Started with 1 machine, just out of curiosity.', 'Grew to 50 machines in one year.', 'Moved from an 80 sq ft cabin to a 2,500 sq ft building.', 'Built profitable D2C and B2B businesses.'],
    cta: 'Watch my bootstrap journey',
    image: '/images/founder-factory.jpg',
    imageAlt: 'Founder 3D printing factory and print farm operations',
    videoUrl: httpsUrl(import.meta.env.VITE_FACTORY_VIDEO_URL),
  },
  whyNow: {
    heading: 'Why Now Is the Best Time to Start',
    description: "If 3D printing is so powerful, why wasn't everyone doing it? Because until recently, these 4 things weren't ready. Now they are.",
    items: [
      ['01', 'Affordable Technology', 'A good 3D printer used to cost lakhs. Today, a capable machine the size of a computer costs ₹15–20K, so anyone can start manufacturing from home.', 'Lakhs of rupees', '₹15–20K'],
      ['02', 'The AI Revolution', 'You no longer need a team of 3D designers. Explain your idea in a voice note, let AI create the design, and hold the prototype in your hands within hours.', 'Design team, weeks', 'AI, a few hours'],
      ['03', "India's Massive Consumer Market", "India's consumer products market is a monster that never gets full. 3D-printed products fit into almost every category:", '', ''],
      ['04', 'Ready Infrastructure', "Global printer brands are now in India, Indian filament makers have arrived, and local suppliers and support are easy to find. You don't need to import anything.", 'Import everything', 'Buy locally'],
    ],
    categories: ['Home décor', 'Office accessories', 'Functional products', 'Medical & healthcare', 'Utility products', 'Customized gifting', 'Corporate gifting', 'Kitchen & dining', 'Toys & collectibles', 'Auto & bike accessories', 'Jewellery & fashion', 'Spare parts'],
  },
  masterclass: {
    heading: 'Everything You Get In The Live Masterclass',
    description: 'Live teaching, full support and every resource you need to start your 3D printing business.',
    items: [
      ['Recording Of Every Session', 'Missed a class? Watch the full recording anytime.'],
      ['Separate Doubt-Solving Sessions', 'Extra live sessions only for your questions, apart from the main classes.'],
      ['All Resources & Coupons', 'PDFs, templates, supplier lists and exclusive coupons for every attendee.'],
      ['Private Community', 'Connect with other 3D printing entrepreneurs and grow together.'],
      ['Free Content Updates', 'Get every new lesson and update we add, at no extra cost.'],
      ['WhatsApp Support', 'Get help quickly from our team, right on WhatsApp.'],
    ],
  },
  experience: { heading: 'Inside The 3D Printing Millionaire Experience', description: 'Preview the live machine demonstrations, product builds, and practical business training.', cta: 'Start Building Your 3D Printing Business' },
  audience: {
    heading: 'A Business Opportunity For People Who Want To Build Something Of Their Own.', description: "Whether you're looking for a second source of income, starting your first business or expanding an existing one, 3D printing opens up an entirely new world of possibilities.", subheading: 'Who Is This Course For?',
    items: [
      ['01', 'Working Professionals', 'Looking to build a business alongside your 9-to-5 job and create an additional source of income.'], ['02', 'Students & Young Entrepreneurs', 'Want to explore an emerging business opportunity instead of following the conventional career path.'], ['03', 'Homemakers', 'Looking to start something of their own and build a product business right from home.'], ['04', 'Existing Shop Owners', 'Want to add a new product category and offer unique, customisable products to existing customers.'], ['05', 'Aspiring D2C Founders', 'Want to create their own product brand without setting up a traditional manufacturing facility.'], ['06', 'Business Owners', 'Looking to explore new revenue streams through customised products and 3D printing.'], ['07', 'Corporate & B2B Entrepreneurs', 'Want to manufacture customised products, corporate gifts and bulk orders for businesses.'], ['08', 'Creative Individuals', 'Love making things and want to turn their creativity and ideas into physical products people can buy.'], ['09', 'Early Opportunity Seekers', 'Always looking for emerging markets and new business models before they become mainstream.']
    ]
  },
  notFor: {
    heading: 'This Is NOT For You If…',
    items: [
      ['I want money without any effort.', 'This is a real business. It takes real work.'],
      ["I can't give 1–2 hours a day.", 'Your business grows only as much time as you give it.'],
      ["I don't want to learn anything new.", "Machines, design, selling: you'll be learning new skills."],
      ["I'll start someday. Not now.", 'Knowledge without action changes nothing.'],
    ],
  },
  curriculum: {
    heading: 'Everything You Need To Start Your 3D Printing Business.',
    items: [
      ['01', 'Business Models', 'Explore four different business opportunities and choose your niche.'],
      ['02', 'Machine Selection', 'Learn which machine to buy, why and how.'],
      ['03', 'Filaments & Tools', 'Understand different filaments, materials and accessories.'],
      ['04', 'Business Models & Applications', 'D2C, B2B, printing as a service and more.'],
      ['05', 'Find Your First Customers', 'Learn how to acquire your first 100 customers.'],
      ['06', 'Costing, Pricing & Mistakes', 'Calculate production costs, price products and avoid costly mistakes.'],
      ['07', '30-Day Business Roadmap', 'A practical roadmap to work towards ₹1 lakh+ monthly sales.'],
    ],
  },
  bonuses: {
    eyebrow: 'FIVE FREE BONUSES',
    heading: 'Enroll Today & Get 5 Exclusive Bonuses',
    headingAccent: 'FREE!',
    items: [
      ['Bonus 1', '3D Printing Millionaire Book', 'Our complete business guide, the same playbook we used to build our brand. Yours free.'],
      ['Bonus 2', '2 Live Q&A Sessions', 'Two extra live sessions where we answer your questions directly.'],
      ['Bonus 3', 'Machine & Accessories Discounts', 'Coupon codes worth over ₹15,000 to buy machines, filaments, tools and accessories for your business.'],
      ['Bonus 4', '1 Lakh+ Ready-to-Print 3D Files', 'A curated library sorted by category, to start selling or to practise on. Subject to each file’s commercial usage rights.'],
      ['Bonus 5', 'Win A Bambu Lab A1 3D Printer', 'Every attendee gets an entry into our giveaway. One lucky winner takes home a brand-new Bambu Lab A1. Terms and conditions apply.'],
    ],
  },
  pricing: {
    heading: 'Start Building Your 3D Printing Business Today.',
    title: '3D Printing Millionaire',
    subtitle: 'Your complete roadmap to starting a product manufacturing business from home.',
    includedLabel: "What's included:",
    includedItems: [
      'Complete course access.',
      'All business modules.',
      'Practical demonstrations.',
      'Business resources and calculators.',
      '5 FREE bonuses.',
    ],
    cta: 'START YOUR 3D PRINTING BUSINESS',
  },
  beginner: { heading: "You Don't Need To Be An Engineer. You Need The Willingness To Build.", description: 'No prior 3D printing, design, or business experience needed. We guide you step by step.', cta: 'Start Your 3D Printing Journey' },
  home: {
    heading: "You Don't Need To Quit Your Job To Start Your Own Business.", description: 'Start manufacturing and selling products right from home—no factory or big investment required.',
    points: ['No factory or commercial space needed', 'No large team required to start', 'No engineering or design degree needed', 'No massive upfront inventory'], support: 'Start small, manufacture on demand, and grow one order at a time.', emphasis: 'All you need is one machine, the right model, and a clear roadmap.', cta: 'Start Your 3D Printing Business'
  },
  final: { heading: 'Waiting For The Perfect Time To Start?', description: 'Start with one machine, learn the core skills, and launch one product at a time.', emphasis: 'Start with one machine. Learn the right skills. Build one product at a time.', points: ['Find the right business model', 'Manufacture and price your products', 'Follow a 30-day launch roadmap'], close: 'Your business journey can start right at home.', cta: 'Start Your 3D Printing Business' },
  faqs: [
    ['Who is this course for?', 'Students, working professionals, homemakers, shop owners and aspiring entrepreneurs who want to start a 3D printing business.'], ['Do I need prior 3D printing experience?', 'Not at all. We start from the basics and guide you step by step.'], ['What will I learn?', "You'll learn business models, machine selection, product creation, pricing, customer acquisition and how to launch your business."], ['Do I need to own a 3D printer?', "No. You'll learn which machine to buy and how to choose the right one for your business."], ['How long is the course?', "The live masterclass includes six sessions of up to one hour each, plus separate doubt-solving sessions."], ['Is the course theoretical or practical?', "It's practical. You'll see live machine demonstrations, product creation, pricing examples and real business applications."], ['How much investment is required to start?', 'It depends on your chosen business model. Some setups can start with a machine costing around ₹20,000–₹30,000.'], ['Will I learn how to get customers?', "Yes. You'll get a practical first-100-customers playbook covering Instagram, WhatsApp, local businesses and B2B sales."], ['Will this course guarantee ₹1 lakh per month?', 'No income is guaranteed. We provide the knowledge, tools and a 30-day roadmap to help you work towards that business target.']
  ]
} as const;
