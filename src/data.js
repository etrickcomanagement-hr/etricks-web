// ====== EDIT THESE: contact details & team ======
export const CONTACT = {
  email: 'hello@etricks.co',
  phone: '+92 314 829 1326',
  whatsapp: '923148291326',
  city: 'Multan, Pakistan',
  instagram: 'https://www.instagram.com/etricks.co',
  tiktok: 'https://www.tiktok.com/@etricks.co',
  facebook: 'https://www.facebook.com/etricks.co/',
  youtube: 'https://www.youtube.com/@eTricksbyshahmohsin',
}

// Our own backend (saves enquiries and bookings, emails the team). Leave url empty to keep using FormSubmit.
// When it is set up, put its address here, for example 'https://api.etricks.co' (no slash at the end).
export const BACKEND = { url: import.meta.env.VITE_BACKEND_URL || '' }

// Call booking: which weekdays (0 = Sun ... 6 = Sat) and time slots to offer. Times are Pakistan time.
export const BOOKING = {
  days: [1, 2, 3, 4, 5, 6],
  howManyDays: 8,
  slots: ['10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM', '12:00 AM', '1:00 AM', '2:00 AM'],
  tz: 'Pakistan time (PKT)',
}

// About page. Put an office photo in /public and set OFFICE.img = '/office.webp' to replace the artwork.
export const OFFICE = { img: '/office.webp', city: 'Multan, Pakistan', coords: '30.1575° N · 71.5249° E' }

export const PILLARS = [
  ['Dedicated store teams', 'People assigned to your store by name, who learn your catalogue and stay.'],
  ['Hands-on store management', 'Listings, orders and issues handled every day, not once a month.'],
  ['Clear client reporting', 'Plain-language updates on what was done and what comes next.'],
]

export const WORK_STEPS = [
  ['Agree the scope', 'We write down what we will do, who does it and what it costs, before any work starts.'],
  ['Assign a dedicated team', 'A named team and one coordinator take ownership of your store.'],
  ['Share progress regularly', 'You get honest updates on a steady rhythm, with a clear next step each time.'],
]

// Management page
export const MANAGE_PLATFORMS = [
  ['Amazon', 'Listing optimisation, inventory watch and advertising support.', ['Listing creation and optimisation', 'Inventory and order handling', 'Account health monitoring', 'Advertising support']],
  ['eBay', 'Bulk listings, orders and the daily tasks that keep a store tidy.', ['eBay Seller Account Setup & Verification', 'eBay Listing Creation & Optimisation', 'Stock, Fulfilment & Buyer Support', 'Seller Performance & Sales Reporting']],
  ['TikTok Shop', 'Shop set-up, product uploads and help with content and orders.', ['Shop set-up and uploads', 'Content and creator coordination', 'Campaign and promotion planning', 'Order and returns support']],
  ['Etsy', 'Listings and shop management that keep your brand voice intact.', ['Etsy Shop Setup & Verification', 'Etsy Listing Creation & SEO', 'Order Management & Buyer Support', 'Shop Analytics & Sales Optimisation']],
  ['Walmart', 'Catalogue updates, stock checks and everyday store operations.', ['Catalogue and item set-up', 'Compliance and quality checks', 'Inventory updates', 'Sales and returns reporting']],
  ['Shopify', 'A branded storefront that is quick to browse and simple to run.', ['Theme and store set-up', 'Products and collections', 'Apps and automations', 'Speed and conversion tuning']],
  ['Temu', 'Seller set-up, listings and order coordination.', ['Seller account set-up', 'Listing and pricing management', 'Order flow monitoring', 'Regular performance updates']],
]

export const WHY_TEAM = [
  ['Dedicated department teams', 'Listings, operations, support and growth each have their own specialists.'],
  ['A team for your project', 'Named people who understand your store and what matters most to it.'],
  ['Coordinated daily work', 'One coordinator keeps tasks and departments moving in step.'],
  ['Clear communication', 'Regular updates and one clear point of contact.'],
]

export const ACTIVITY = [
  ['New order received', 'Order queued for packing'],
  ['Payment confirmed', 'Funds cleared on the platform'],
  ['Order shipped', 'Label printed and handed over'],
  ['Tracking updated', 'Customer notified automatically'],
  ['Listing refreshed', 'Title and photos improved'],
  ['Stock level synced', 'Low-stock alert resolved'],
  ['Customer message answered', 'Replied within the target time'],
]

export const PLATFORMS = ['Amazon', 'TikTok Shop', 'eBay', 'Etsy', 'Walmart', 'Shopify', 'Temu']

// sub = small cards under the description, note = a highlighted line (like pricing), cta = [button text, link]
export const SERVICES = [
  { n: '01', t: 'E-Commerce Management', ico: '◎',
    d: 'The daily grind of running a store, handled. Listings, orders, stock, customer messages and weekly reporting, run by a team that knows your catalogue.',
    tags: ['Listings', 'Orders', 'Inventory', 'Reporting'],
    cta: ['See how management works', '/management'] },
  { n: '02', t: 'Account Recovery', ico: '↺',
    d: 'Suspended, restricted or flagged? We trace the cause, write the appeal and rebuild trust with the marketplace.',
    tags: ['Appeals', 'Root-cause fixes', 'Reinstatement'],
    cta: ['Talk to us about this', '/contact'] },
  { n: '03', t: 'Company Formation', ico: '▣', subtitle: 'UK Ltd & US LLC Formation',
    d: 'Set up a UK limited company or a US LLC for your eCommerce business. We guide you through the registration requirements, help prepare your formation documents, and explain the next steps once your company is registered.',
    sub: [
      ['UK Ltd', 'Get support with your Companies House registration, including company details, director and shareholder information, and registered office requirements.'],
      ['US LLC', 'Get support with state registration, including formation paperwork, member details, and registered agent requirements.'],
    ],
    note: ['Formation packages start at $300 USD.', 'We confirm your package inclusions and applicable fees before you proceed.'],
    tags: [],
    cta: ['Get a Formation Quote', '/contact'] },
  { n: '04', t: 'Software & Automation', ico: '⌘',
    d: 'We build custom software around how your business works. From client portals and team dashboards to automated approvals and reporting, we connect your tools and take repetitive tasks off your team’s plate, so everyone can see what’s done and what needs their attention.',
    tags: [],
    cta: ['Tell Us What You Want to Automate', '/contact'] },
  { n: '05', t: 'Web & Software Development', ico: '◇',
    d: 'We build websites, online stores, web and mobile apps, and custom software for businesses across industries. Whether you’re launching something new or upgrading an existing platform, we develop it around how your business works and what your customers need.',
    tags: ['Websites', 'eCommerce', 'Web & Mobile Apps', 'Custom Software'],
    cta: ['Discuss Your Project', '/contact'] },
  { n: '06', t: 'Marketing & Consulting', ico: '↗',
    d: 'We help businesses across industries reach the right audience and turn interest into enquiries or sales. From planning your marketing strategy to running paid campaigns and managing your social media, we handle the day-to-day work and show you what’s performing.',
    sub: [
      ['Digital Marketing', 'Campaign strategy, paid advertising, audience targeting, and performance reporting.'],
      ['Social Media Management', 'Content planning, post design and copywriting, scheduling, and tracking what your audience responds to.'],
    ],
    tags: ['Paid Ads', 'Social Media', 'Content Strategy'],
    cta: ['Discuss Your Marketing Goals', '/contact'] },
]

export const PLATFORM_DETAIL = {
  Amazon: { line: 'Marketplace depth, done carefully.', points: ['Listing creation and optimisation', 'Inventory and order handling', 'Account health monitoring', 'Suspension appeals and reinstatement'] },
  'TikTok Shop': { line: 'Where content meets checkout.', points: ['Shop setup and product uploads', 'Content and creator support', 'Campaign and promotion planning', 'Order and returns management'] },
  eBay: { line: 'Steady, tidy store operations.', points: ['eBay Seller Account Setup & Verification', 'eBay Listing Creation & Optimisation', 'Stock, Fulfilment & Buyer Support', 'Seller Performance & Sales Reporting'] },
  Etsy: { line: 'A shop that keeps your brand voice.', points: ['Etsy Shop Setup & Verification', 'Etsy Listing Creation & SEO', 'Order Management & Buyer Support', 'Shop Analytics & Sales Optimisation'] },
  Walmart: { line: 'Built for strict marketplace rules.', points: ['Seller onboarding support', 'Catalogue and item set-up', 'Compliance and quality checks', 'Reporting on sales and returns'] },
  Shopify: { line: 'Your own storefront, running well.', points: ['Store setup and theme tuning', 'Product and collection management', 'App and automation set-up', 'Conversion and speed improvements'] },
  Temu: { line: 'Selling on a fast-moving platform.', points: ['Seller account set-up', 'Listing and pricing management', 'Order flow monitoring', 'Regular performance updates'] },
}

export const STEPS = [
  ['Understand', 'We look at your store, your numbers and what you want it to become, before touching a thing.'],
  ['Plan & assign', 'We agree the scope in writing and put a named team on your account.'],
  ['Run & coordinate', 'Day-to-day work happens quietly in the background, with one point of contact for you.'],
  ['Report & improve', 'Regular, plain-language updates, with a clear next step every time.'],
]

export const MARKETS = [['United Kingdom', 'UK'], ['United States', 'USA'], ['Australia', 'AU'], ['Canada', 'CA'], ['Saudi Arabia', 'KSA']]

export const PROMISES = [
  ['A named team', 'You will always know who is working on your store and who to ask.'],
  ['No black boxes', 'Everything we do is logged and reported, in language you do not need a degree to read.'],
  ['Ready for the long run', 'We are built for ongoing care, not a quick launch and a goodbye.'],
]

// Founder / CEO. Edit the name, quote and principles here.
export const FOUNDER = {
  name: 'Shah Mohsin', // TODO: confirm spelling
  role: 'Founder & CEO',
  img: '/team-mohsin.webp',
  quote: 'I started eTricks because I wanted store owners to know who is working on their business, what has been done and where we need their input.',
  principles: [
    ['Know who is working on your business', 'Every client should be able to name the people behind their store, and reach them.'],
    ['Show the work', 'What has been done, what is next and where we need your input, said plainly and on a regular rhythm.'],
    ['Build a team, not a queue', 'Launching is only the start. Stores need people who stay, learn the catalogue and sweat the details.'],
    ['Make decisions on real numbers', 'Our job is to keep stores running smoothly and give owners the information they need to choose well.'],
    ['Earn trust from Pakistan, worldwide', 'We want to be the eCommerce agency from Pakistan that store owners everywhere count on.'],
  ],
}

export const TEAM = [
  // dept = the section they belong to.
  // summary / about / handles / focus / talkAbout are written from each person's role. Edit freely.
  // facts is optional: add real details like [['Experience', '6 years'], ['Platforms', 'Amazon, eBay']] and they appear in the profile.
  { n: 'Shah Mohsin', r: 'Founder & CEO', dept: 'Leadership', img: '/team-mohsin.webp', facts: [],
    summary: 'Sets the direction and keeps every client relationship personal.',
    about: 'Shah Mohsin founded eTricks so store owners would always know who is working on their business, what has been done and where their input is needed. He sets the direction of the company, keeps the standard high across every department and stays close to client relationships as the agency grows from Multan to markets worldwide.',
    handles: [
      ['Vision and strategy', 'Where eTricks is heading, and which markets and services come next.'],
      ['Client relationships', 'Stays close to clients so the service stays personal as the team grows.'],
      ['Team direction', 'Aligns the department teams around clear goals and one standard of work.'],
      ['Quality and trust', 'Makes sure clients always know who is handling what.'],
    ],
    focus: ['Strategy', 'Client relationships', 'Growth', 'Culture'],
    talkAbout: ['Long-term plans and partnerships', 'Anything you want escalated', 'Feedback on how we work'] },

  { n: 'Syed Sheraz', r: 'Operations Manager', dept: 'Operations', img: '/team-shahraz.webp', facts: [],
    summary: 'Keeps the daily work moving across every department.',
    about: 'Syed Sheraz looks after how the work gets done day to day. He coordinates the department teams, keeps tasks moving and makes sure every project has an owner, so clients get steady attention and clear updates.',
    handles: [
      ['Daily operations', "Keeps each store's routine tasks on schedule."],
      ['Cross-team coordination', 'Connects listings, support, growth and development so nothing falls between teams.'],
      ['Process and quality', 'Checks that work meets the agreed standard before it reaches a client.'],
      ['Reporting rhythm', 'Makes sure regular updates reach clients on time.'],
    ],
    focus: ['Operations', 'Coordination', 'Quality', 'Delivery'],
    talkAbout: ['Timelines and progress', 'Who is handling which task', 'Process and workflow improvements'] },

  { n: 'Talha Syed', r: 'Head of E-Commerce Operations', dept: 'E-Commerce', img: '/team-talha.webp', facts: [],
    summary: 'Leads the teams that run client stores across the marketplaces.',
    about: 'Talha Syed leads e-commerce operations at eTricks. He oversees client stores across Amazon, eBay, TikTok Shop, Etsy, Walmart, Shopify, and Temu. He coordinates store teams, keeps clients updated on performance, and follows up on issues through resolution.',
    handles: [
      ['Operations Oversight', 'Reviews daily store activity and account health.'],
      ['Team Management', 'Sets priorities with team leads and tracks progress.'],
      ['Client Updates', 'Shares store performance, completed work, and next steps.'],
      ['Query & Issue Resolution', 'Answers client queries and follows up until issues are resolved.'],
    ],
    focus: ['Marketplaces', 'Listings', 'Orders', 'Account health'],
    talkAbout: ['Running or fixing a store on any platform', 'Listing and catalogue problems', 'Suspended or restricted accounts'] },

  { n: 'Muhammad Hamza', r: 'Business Development Manager', dept: 'Growth', img: '/team-hamza.webp', facts: [],
    summary: 'Leads business development and scopes new projects with prospective clients.',
    about: 'Muhammad Hamza leads business development and lead generation at eTricks. He works with prospective clients to understand their goals, define the scope of new projects, and identify where automation can reduce manual work.',
    handles: [
      ['Lead Generation & Outreach', 'Identifies potential clients and manages outreach and follow-ups.'],
      ['Client Discovery', 'Discusses business goals, current challenges, and project requirements.'],
      ['Project Scope & Proposals', 'Defines deliverables, pricing, and next steps for new projects.'],
      ['Automation Planning', 'Reviews manual workflows and identifies tasks and reporting that can be automated.'],
    ],
    focus: ['Business Development', 'Lead Generation', 'Project Scoping', 'Workflow Automation'],
    talkAbout: ['Starting a project with eTricks', 'Project scope, pricing, and proposals', 'Automating repetitive tasks and reporting'] },

  { n: 'Muhammad Zeeshan', r: 'eBay Trainer', dept: 'Training', img: '/team-trainer.webp', facts: [],
    summary: 'Trains students and freshers to run an eBay store from scratch.',
    about: 'Muhammad Zeeshan helps students and freshers learn how to manage an eBay store from scratch. His training starts with Seller Hub basics and builds towards practical tasks like researching products, creating listings, and handling orders.',
    handles: [
      ['eBay Basics', 'Introduces beginners to Seller Hub and how an eBay store operates.'],
      ['Product Research & Listings', 'Teaches learners how to compare products and create listings with clear titles and accurate item details.'],
      ['Orders & Buyer Support', 'Walks learners through order tracking, buyer messages, and returns.'],
      ['Practice & Feedback', 'Reviews practice tasks and shows learners what to improve before handling live store work.'],
    ],
    focus: ['Beginner Training', 'Product Research', 'Listing Optimisation', 'Store Operations'],
    talkAbout: ['Getting started with eBay without prior experience', 'What you’ll learn and practise during training', 'Preparing for your first eBay operations role'] },

  { n: 'Tahreem Afzal', r: 'Marketplace Performance Manager', dept: 'E-Commerce', img: '/team-tahreem.webp', facts: [],
    summary: 'Reviews how client stores perform and finds where to improve them.',
    about: 'Tahreem Afzal reviews how client stores perform across the marketplaces eTricks manages. She uses sales, conversion, and advertising data to identify where listings, pricing, or promotions can improve. She works with store teams to make those changes and tracks their impact.',
    handles: [
      ['Store Performance Reviews', 'Tracks sales, conversion rates, and advertising performance.'],
      ['Listing & Pricing Optimisation', 'Identifies which products need listing updates or pricing changes.'],
      ['Advertising & Promotions', 'Reviews campaign results and recommends where to adjust spend.'],
      ['Performance Follow-Up', 'Coordinates changes with store teams and measures the results.'],
    ],
    focus: ['Marketplace Analytics', 'Listing Optimisation', 'Pricing Strategy', 'Advertising Performance'],
    talkAbout: ['How your store and products are performing', 'Which listings, prices, or promotions to review', 'What changed after a store update or campaign'] },

  { n: 'Kawish Khan', r: 'Client Success Manager', dept: 'Client Success', img: '/team-kawish.webp', facts: [],
    summary: 'Point of contact for clients from onboarding onward.',
    about: 'Kawish Khan is a point of contact for eTricks clients from onboarding onward. She keeps clients informed about their stores, coordinates requests with the teams managing them, and follows up until clients have a clear answer or next step.',
    handles: [
      ['Client Onboarding', 'Confirms client goals, priorities, and reporting preferences.'],
      ['Client Updates & Reporting', 'Shares store performance, completed work, and upcoming priorities.'],
      ['Queries & Issue Resolution', 'Answers client questions and follows up with the relevant team.'],
      ['Feedback & Follow-Up', 'Collects client feedback and tracks agreed actions through completion.'],
    ],
    focus: ['Client Onboarding', 'Performance Reporting', 'Issue Resolution', 'Client Feedback'],
    talkAbout: ['What to expect when you start with eTricks', 'Your store updates, reports, and next steps', 'Questions, concerns, or feedback about your account'] },
]

// Results: real figures from the seller dashboards of accounts we manage. One entry per account.
// Add a new account by copying an entry. shots = cropped dashboard screenshots in public/results: [file, caption]. The first one is shown large.
export const RESULTS = [
  { id: 'tts-b', platform: 'TikTok Shop', tag: 'UK seller · Food & Beverages',
    gmvLabel: 'Sales (GMV) in 6 months', gmv: 129639, gmvUp: '102.86%', gmvNote: 'Compared with the six months before.',
    shots: [
      ['/results/b-sales.webp', 'Six months of sales and orders'],
      ['/results/b-28days.webp', 'Last 28 days'],
      ['/results/b-health.webp', 'Account health rating'],
      ['/results/b-payouts.webp', 'Recent payouts'],
    ],
    stats: [['Orders', '10,071'], ['Customers', '9,984'], ['Live products', '883'], ['Reviews', '1,396']],
    highlights: [
      ['Last 28 days', '£21,086', 'Up 72.3%, with 37,632 shop visitors.'],
      ['Orders growth', '+112.29%', 'Six months compared with the six months before.'],
      ['Account health', 'Healthy', 'Rating 348. Late-dispatch rate 0%.'],
    ],
    source: 'TikTok Shop Seller Centre', period: '11 May to 11 Nov 2026' },
  { id: 'tts-a', platform: 'TikTok Shop', tag: 'UK seller · Food & Beverages',
    gmvLabel: 'Sales (GMV) in 6 months', gmv: 40232, gmvUp: '4.1%', gmvNote: 'Compared with the six months before.',
    shots: [
      ['/results/a-sales.webp', 'Six months of sales and orders'],
      ['/results/a-30days.webp', 'Last 30 days'],
      ['/results/a-score.webp', 'Shop performance score'],
      ['/results/a-payouts.webp', 'Recent payouts'],
    ],
    stats: [['Orders', '3,916'], ['Customers', '3,882'], ['Live products', '812'], ['Reviews', '1,023']],
    highlights: [
      ['Last 30 days', '£15,646', 'Up 299.85% on the 30 days before, from 1,245 orders.'],
      ['Shop performance score', '4.1 / 5', 'Better than 79% of peers in the category.'],
      ['Account health', 'Healthy', 'Seller-fault cancellation rate 0.89% (target under 2.5%).'],
    ],
    source: 'TikTok Shop Seller Centre', period: '11 May to 11 Nov 2026' },
  // eBay screenshots are shown whole (whole: true = never cropped, even in the small previews).
  { id: 'ebay-a', platform: 'eBay', tag: 'Australia · eBay store', currency: 'AU $', whole: true,
    gmvLabel: 'Sales in the last 31 days', gmv: 5097, gmvUp: '777.3%', gmvNote: 'Compared with the period before.',
    shots: [
      ['/results/ebay-a-overview.webp', 'Seller Hub overview: listings, orders and sales'],
      ['/results/ebay-a-performance.webp', 'Advertising, traffic, seller level and feedback'],
      ['/results/ebay-a-payouts.webp', 'Payouts'],
    ],
    stats: [['Orders (90 days)', '360'], ['Sales (90 days)', 'AU $5,685'], ['Listing impressions', '854,278'], ['Feedback', '98.8%']],
    highlights: [
      ['Last 7 days', 'AU $3,633', 'Promoted listings brought AU $3,623 in ad sales at a 9.32 return on ad spend.'],
      ['Seller level', 'Above Standard', 'eBay shows Top-rated Seller if the account were evaluated today.'],
      ['Service metrics', '0.00%', 'Transaction defect rate and late shipment rate are both 0.00%.'],
    ],
    source: 'eBay Seller Hub', period: '13 Oct to 12 Nov 2026' },
  { id: 'ebay-b', platform: 'eBay', tag: 'Australia · eBay store', currency: 'AU $', whole: true,
    gmvLabel: 'Sales in the last 31 days', gmv: 3326, gmvUp: '620.3%', gmvNote: 'Compared with the period before.',
    shots: [
      ['/results/ebay-b-overview.webp', 'Seller Hub overview: listings, orders and sales'],
      ['/results/ebay-b-performance.webp', 'Advertising, traffic, seller level and feedback'],
      ['/results/ebay-b-payouts.webp', 'Payouts'],
    ],
    stats: [['Orders (90 days)', '234'], ['Sales (90 days)', 'AU $3,975'], ['Listing impressions', '444,759'], ['Feedback', '97.1%']],
    highlights: [
      ['Last 7 days', 'AU $1,940', 'Promoted listings brought AU $1,987 in ad sales at an 8.67 return on ad spend.'],
      ['Traffic', '+118.7%', 'Listing impressions up 118.7% and page views up 136.6%.'],
      ['Sales conversion rate', '5.0%', 'Up 1.6 points. Transaction defect rate 0.00%.'],
    ],
    source: 'eBay Seller Hub', period: '13 Oct to 12 Nov 2026' },
  { id: 'etsy-a', platform: 'Etsy', tag: 'Etsy shop', currency: 'AU $', whole: true,
    gmvLabel: 'Sales this year (Jan to Nov 2026)', gmv: 16322, gmvNote: 'Net profit on Etsy for the year: AU $13,603, after fees and marketing.',
    shots: [
      ['/results/etsy-a-finance.webp', 'Payment account: sales, fees and net profit this year'],
      ['/results/etsy-a-stats.webp', 'All-time shop stats'],
      ['/results/etsy-a-dashboard.webp', 'Shop Manager dashboard'],
    ],
    stats: [['Sales', '583'], ['Shop rating', '4.4 / 5'], ['Visits (all time)', '14.9K'], ['Views (all time)', '28.8K']],
    highlights: [
      ['Net profit this year', 'AU $13,603', 'From AU $16,322 in sales, with AU $2,118 in fees and AU $602 in marketing.'],
      ['Orders (all time)', '526', 'All-time revenue of USD 7,681 on the shop stats page.'],
      ['Shop rating', '4.4 / 5', 'From 89 reviews, with 10 active listings.'],
    ],
    source: 'Etsy Shop Manager', period: 'January to November 2026' },
  { id: 'etsy-b', platform: 'Etsy', tag: 'Etsy shop', currency: 'AU $', whole: true,
    gmvLabel: 'Sales this year (Jan to Nov 2026)', gmv: 15303, gmvNote: 'Net profit on Etsy for the year: AU $12,661, after fees and marketing.',
    shots: [
      ['/results/etsy-b-finance.webp', 'Payment account: sales, fees and net profit this year'],
      ['/results/etsy-b-shoppers.webp', 'Shopper stats'],
      ['/results/etsy-b-dashboard.webp', 'Shop Manager dashboard'],
    ],
    stats: [['Sales', '644'], ['Shop rating', '4.5 / 5'], ['Favourites', '707'], ['Cities reached', '531']],
    highlights: [
      ['Net profit this year', 'AU $12,661', 'From AU $15,303 in sales, with AU $2,186 in fees and AU $456 in marketing.'],
      ['Reach', '27 countries', 'Orders shipped to 531 cities in 27 countries.'],
      ['Shop rating', '4.5 / 5', 'From 81 reviews, with 14 repeat buyers and 58 shop followers.'],
    ],
    source: 'Etsy Shop Manager', period: 'January to November 2026 (shopper stats from Nov 2025)' },
  { id: 'walmart-b', platform: 'Walmart', tag: 'USA · Walmart Marketplace', currency: '$', whole: true,
    gmvLabel: 'Sales (GMV) in 2026', gmv: 222381, gmvNote: 'From 11,170 orders and 13,415 units sold.',
    shots: [
      ['/results/walmart-b-sales.webp', 'Sales in 2026: GMV, units, orders and average order value'],
      ['/results/walmart-b-payout.webp', 'Payout for 17 to 31 October'],
      ['/results/walmart-b-balance.webp', 'Open balance for 31 October to 14 November'],
      ['/results/walmart-b-home.webp', 'Seller Center home'],
      ['/results/walmart-b-performance.webp', 'Performance standards'],
    ],
    stats: [['Orders', '11,170'], ['Units sold', '13,415'], ['Average order', '$16.58'], ['Account rating', '4.32']],
    highlights: [
      ['Paid out, 17 to 31 Oct', '$12,019', 'A further $9,221 is the open balance for 31 Oct to 14 Nov.'],
      ['Valid tracking', '99.2%', 'Walmart standard is 99% or above.'],
      ['Cancellations', '0.2%', 'Walmart standard is 2% or below. Returns 0.8%, standard 6% or below.'],
    ],
    source: 'Walmart Seller Center', period: 'January to November 2026' },
  { id: 'walmart-a', platform: 'Walmart', tag: 'USA · Walmart Marketplace', currency: '$', whole: true,
    gmvLabel: 'Current account balance', gmv: 5630, gmvNote: 'With 12 orders today and an account rating of 5.00.',
    shots: [
      ['/results/walmart-a-home.webp', 'Seller Center home'],
      ['/results/walmart-a-performance.webp', 'Performance standards'],
    ],
    stats: [['Account rating', '5.00'], ['Seller response', '100%'], ['Valid tracking', '99.5%'], ['Cancellations', '0.1%']],
    highlights: [
      ['Seller response', '100.0%', 'Walmart standard is 95% or above.'],
      ['Returns', '0.5%', 'Walmart standard is 6% or below.'],
      ['Negative feedback', '0.1%', 'Walmart standard is 2% or below.'],
    ],
    source: 'Walmart Seller Center', period: 'November 2026' },
]

export const FAQS = [
  ['What can eTricks help me with?', 'Running your online store day to day, recovering suspended accounts, setting up a company, building custom software, web development and marketing. If you are not sure which you need, we will work it out with you.'],
  ['Do you work with new sellers or established brands?', 'Both. Some clients are launching their first store, others are running several and need dependable hands. We start by learning where you are.'],
  ['Can I hire you for just one task?', 'Yes. You can bring us in for a single project or keep us for ongoing support. Scope, responsibilities and pricing are agreed before we start.'],
  ['Who will actually handle my project?', 'A dedicated team for your account, with one coordinator who keeps you updated and pulls in specialists whenever needed.'],
  ['Which platforms and markets do you cover?', 'Amazon, TikTok Shop, eBay, Etsy, Walmart, Shopify, Temu and more, for sellers in the UK, USA, Australia, Canada and Saudi Arabia.'],
  ['How do we get started, and what does it cost?', 'Book a free consultation and tell us about your goals. We reply with a proposal covering the work, the price and the next steps. Cost depends on scope and how much support you want.'],
]
