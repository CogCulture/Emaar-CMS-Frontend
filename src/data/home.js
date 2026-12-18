export const home = {
  seo: {
    title: "Emaar India - A Blend Of Lifestyle, Commercial Spaces & Residential Projects",
    description:
      "Emaar India is a leading real estate developer with residential, commercial and lifestyle projects across India.",
    image: "/images/hero-poster.webp",
  },
  hero: {
    title: "Emaar India",
    alt: "Emaar India Business Centre",
    poster: "/images/hero-poster.webp",
    mobilePoster: "/images/hero-poster.webp",
    video: "/videos/emaar.mp4",
    mobileVideo: "/videos/emaar-mobile.mp4",
  },
    search: {
    submitLabel: "Search",
    drawerKicker: "Property Search",
    drawerTitle: "Refine your search.",
    resultsPath: "/latest-launches",
    filters: [
      {
        key: "type", label: "Property Type", bar: true,
        options: [
          { value: "any", label: "Any" },
          { value: "residential", label: "Residential" },
          { value: "commercial", label: "Commercial" },
        ],
      },
      {
        key: "city", label: "City", bar: true,
        options: [
          { value: "any", label: "Any" },
          { value: "delhi-ncr", label: "Delhi NCR" },
          { value: "lucknow", label: "Lucknow" },
          { value: "mohali", label: "Mohali" },
          { value: "jaipur", label: "Jaipur" },
          { value: "indore", label: "Indore" },
          { value: "alibag", label: "Alibag" },
        ],
      },
      {
        key: "price", label: "Price Range", bar: true,
        options: [
          { value: "any", label: "Any" },
          { value: "under-1", label: "Under ₹1 Cr" },
          { value: "1-2", label: "₹1 - 2 Cr" },
          { value: "2-5", label: "₹2 - 5 Cr" },
          { value: "5-plus", label: "₹5 Cr+" },
        ],
      },
      {
        key: "status", label: "Availability", bar: false,
        options: [
          { value: "any", label: "Any status" },
          { value: "just-launched", label: "Just launched" },
          { value: "now-selling", label: "Now selling" },
          { value: "coming-soon", label: "Coming soon" },
        ],
      },
    ],
  },

   launches: {
    kicker: "New Launches",
    title: "Unveil the Latest in Exceptional Living",
    lede: "Explore the latest residences taking shape across Emaar's masterplans, each responding to the character, light and landscape of its setting. View every release, its location and starting price.",
    cue: "Scroll to explore",
    exploreLabel: "Explore",
    registerLabel: "Register",

    items: [
      {
        slug: "serenity-hills",
        name: "Serenity Hills",
        city: "Gurugram",
        type: "Residential",
        config: "3 & 4 BHK",
        priceFrom: "XXXX",
        image: "/images/launches/serenity-hills.png",
        video: "/videos/serenity-hills.mp4",
        href: "/properties/emaar-serenity-hills",
      },
      {
        slug: "elara",
        name: "Elara",
        city: "Lucknow",
        type: "Residential",
        config: "3 & 4 BHK",
        priceFrom: "XXXX",
        image: "/images/launches/elara.png",
        video: "/videos/elara.mp4",
        href: "/properties/elara",
      },
      {
        slug: "urban-ascent",
        name: "Urban Ascent",
        city: "Gurugram",
        type: "Residential",
        config: "3 & 4 BHK",
        priceFrom: "XXXX",
        image: "/images/developments/Urban-Ascent.webp",
        mobileImage: "/images/developments/Urban-Ascent.webp",
        href: "/properties/urban-ascent",
      },
      {
        slug: "emaar-business-square",
        name: "Emaar Business Square",
        city: "Gurugram",
        type: "Commercial",
        priceFrom: "XXXX",
        image: "/images/developments/Business-square.jpg",
        mobileImage: "/images/developments/Business-square-mob.jpg",
        href: "/properties/emaar-business-square",
      },
      {
        slug: "india-business-centre",
        name: "Emaar India Business Centre",
        city: "Gurugram",
        type: "Commercial",
        priceFrom: "XXXX",
        image: "/images/developments/Business-centre.webp",
        mobileImage: "/images/developments/Business-centre.webp",
        href: "/properties/india-business-centre",
      },
    ],
  },
    developments: {
    id: "developments",
    kicker: "Newly Launched",
    title: "Explore All Launches",
    lede: "Discover four new residential launches in Gurugram and Lucknow. Explore each project or register your interest.",
    allLabel: "View all launches",
    allHref: "/latest-launches",
    exploreLabel: "Explore",
    registerLabel: "Register",

    items: [
      {
        slug: "serenity-hills",
        name: "Serenity Hills",
        city: "Gurugram",
        type: "Residential / 3&4 BHK",
        priceFrom: "XXXX",
        image: "/images/developments/Serenity-hills.webp",
        href: "/properties/emaar-serenity-hills",
      },
      {
        slug: "elara",
        name: "ELARA",
        city: "Lucknow",
        type: "Residential / 3&4 BHK",
        priceFrom: "XXXX",
        image: "/images/developments/Elara.webp",
        href: "/properties/elara",
      },
      {
        slug: "urban-ascent",
        name: "Urban Ascent",
        city: "Gurugram",
        type: "Residential / 3&4 BHK",
        priceFrom: "XXXX",
        image: "/images/developments/Urban-Ascent.webp",
        href: "/properties/urban-ascent",
      },
      {
        slug: "elite-oasis",
        name: "Elite Oasis",
        city: "Lucknow",
        type: "Residential / 3&4 BHK",
        priceFrom: "XXXX",
        image: "/images/developments/elite-oasis.webp",
        href: "/properties/elite-oasis",
      },
    ],
  },

  underDevelopment: {
    id: "under-construction",
    kicker: "Under Construction",
    title: "A World Built Around Life",
    lede: "Explore four residential projects taking shape in Alibag and Gurugram, from the villas at Casa Venero to the homes at Urban Oasis.",
    allLabel: "View all developments",
    allHref: "/projects/residential/ongoing",
    exploreLabel: "Explore",
    registerLabel: "Register",

    items: [
      {
        slug: "casa-venero",
        name: "Casa Venero",
        city: "Alibag",
        type: "Residential / Villas",
        priceFrom: "XXXX",
        image: "/images/developments/Casa-Venero.webp",
        href: "/properties/casa-venero",
      },
      {
        slug: "amaris",
        name: "Amaris",
        city: "Gurugram",
        type: "Residential / 2,3&4 BHK",
        priceFrom: "XXXX",
        image: "/images/developments/Amaris.webp",
        href: "/properties/amaris",
      },
      {
        slug: "the-88",
        name: "The 88",
        city: "Gurugram",
        type: "Residential / 2&3 BHK",
        priceFrom: "XXXX",
        image: "/images/developments/The-88.webp",
        href: "/properties/the-88",
      },
      {
        slug: "urban-oasis",
        name: "Urban Oasis",
        city: "Gurugram",
        type: "Residential / 3&4 BHK",
        priceFrom: "XXXX",
        image: "/images/developments/urban-oasis.webp",
        href: "/properties/urban-oasis",
      },
    ],
  },
    communitiesIntro: {
    kicker: "Residential Communities",
    title: "A World Designed Around Living",
    lede: "Thoughtfully planned and shaped by their surroundings, Emaar communities bring together architecture, open spaces and meaningful everyday experiences.",
    cue: "Scroll to explore",
    nextId: "communities",
  },
    communities: {
    id: "communities",
    allLabel: "View all Residential",
    allHref: "/master-developments",
    discoverLabel: "Discover More",
    items: [
      {
        slug: "marbella",
        eyebrow: "Signature living, your way",
        name: "Marbella",
        blurb: "Marbella brings together Spanish-inspired architecture, spacious luxury villas and landscaped surroundings in Sector 66, Gurugram. A private, considered setting that offers the freedom to make every space your own.",
        href: "/marbella",
        images: [
          { src: "/images/communities/Marbella01.webp", alt: "Marbella villas" },
          { src: "/images/communities/Marbella02.webp", alt: "Marbella clubhouse and pool" },
          { src: "/images/communities/Marbella03.webp", alt: "Marbella residence balcony" },
        ],
        video: { src: "/videos/marbella.mp4", poster: "/images/communities/marbella.png", label: "Marbella film" },
      },
     
      {
        slug: "emerald-hills",
        eyebrow: "Space to create your own way of living",
        name: "Emerald Hills",
        blurb: "Set amidst landscaped greens in Sector 65, Emerald Hills offers residential plots within a secure, gated community. With the freedom to build a home around individual aspirations and access to key destinations across Gurugram, Delhi and Faridabad, it brings personal choice and community living together.",
        href: "/emerald-hills",
        images: [
          { src: "/images/communities/Emerald1.webp", alt: "Emerald Hills residences" },
          { src: "/images/communities/Emerald2.webp", alt: "Emerald Hills gazebo" },
          { src: "/images/communities/Emerald3.webp", alt: "Emerald Hills resident" },
        ],
        video: { src: "/videos/emerald-hills.mp4", poster: "/images/communities/emerald-hills.png", label: "Emerald Hills film" },
      },

       {
  slug: "digi-homes",
  eyebrow: "Luxury homes that listen",
  name: "Digi Homes",
  blurb: "Emaar DigiHomes offer enhanced technology-enabled living in naturally lit and well-ventilated apartments. Being three-sided open, these premium, eco-friendly luxury smart homes come with breathtaking views of the Aravalis.",
  href: "/projects/digi-homes",
  images: [
    { src: "/images/communities/Digihomes1.webp", alt: "Emaar DigiHomes residential towers" },
    { src: "/images/communities/Digihomes2.webp", alt: "DigiHomes luxury apartments" },
    { src: "/images/communities/Digihomes3.webp", alt: "DigiHomes landscaped surroundings" },
  ],
  video: {
    src: "/videos/Digihomes.mp4",
    poster: "/images/communities/Digihomes.png",
    label: "DigiHomes film"
  },
},
    ],
  },


    propertiesIntro: {
    kicker: "Emaar Business",
    title: "More than A Destination",
    lede: "From distinctive residences to commercial destinations, Emaar brings together places designed for living, working and connecting.",
    cue: "Scroll to explore",
    nextId: "destinations",
  },

    business: {
    id: "destinations",
    allLabel: "View all commercial projects",
    allHref: "/projects/commercial/ongoing",
    discoverLabel: "Discover More",

    items: [
      {
        slug: "digital-greens",
        eyebrow: "Emaar Business",
        name: "Digital Greens",
        blurb:
          "Explore Digital Greens, an office development in Emaar India’s commercial portfolio. Connect with our team to learn more about the project.",
        href: "/properties/digital-greens",

        images: [
          {
            src: "/images/business/digital-greens/Digital-Greens1.webp",
            alt: "Digital Greens office building",
          },
          {
            src: "/images/business/digital-greens/Digital-Greens2.webp",
            alt: "Digital Greens commercial development",
          },
          {
            src: "/images/business/digital-greens/Digital-Greens3.webp",
            alt: "Digital Greens project view",
          },
        ],

        video: {
          src: null,
          poster: "/images/business/digital-greens/Digital-Greens1.webp",
          label: "Digital Greens project film",
        },
      },

      {
        slug: "capital-tower",
        eyebrow: "Emaar Business",
        name: "Capital Tower",
        blurb:
          "Discover Capital Tower and get in touch with the Emaar India team for commercial space enquiries.",
        href: "/properties/capital-tower",

        images: [
          {
            src: "/images/business/capital-tower/Capital1.webp",
            alt: "Capital Tower office building",
          },
          {
            src: "/images/business/capital-tower/Capital2.webp",
            alt: "Capital Tower commercial development",
          },
          {
            src: "/images/business/capital-tower/Capital3.webp",
            alt: "Capital Tower project view",
          },
        ],

        video: {
          src: null,
          poster: "/images/business/capital-tower/Capital1.webp",
          label: "Capital Tower project film",
        },
      },
    ],
  },

    showcase: {
    id: "destinations",
    title: "Emaar Properties",
    video: { src: "/videos/emaar-destination.mp4", poster: "/images/hero-poster.webp", label: "Emaar brand film" },
    tiles: [
      { label: "Residential Properties", image: "/images/showcase/Residential.webp", href: "/projects/residential/ongoing" },
      { label: "Commercial Properties", image: "/images/showcase/Commercial.webp", href: "/projects/commercial/ongoing" },
    ],
  },
    legacy: {
    id: "legacy",
    title: "A Legacy Built on Vision",
    lede: "Across residential, commercial, hospitality and retail, Emaar's portfolio reflects a long-term vision for places that endure and experiences that matter.",
    stats: [
      { value: 8, label: "Countries" },
      { value: 130900, suffix: "+", label: "Homes delivered" },
      { value: 41, label: "Hotels and resorts" },
      { value: 590, suffix: " mn sq ft", label: "Land bank" },
    ],
  },
    press: {
    id: "press",
    eyebrow: "Press Releases",
    title: "The Latest from Emaar India",
    lede: "Discover the latest announcements, project milestones and developments shaping Emaar's presence across India.",
    allLabel: "All press releases",
    allHref: "/press-releases",
    items: [
      { slug: "press-1", date: "2026-05-11", image: "/images/press/serenity-hills.jpg",
        title: "For decades, Emaar has shaped some of the world's most recognisable landmarks.", href: "/press-releases/press-1" },
      { slug: "press-2", date: "2026-05-11", image: "/images/press/serenity-hills.jpg",
        title: "For decades, Emaar has shaped some of the world's most recognisable landmarks.", href: "/press-releases/press-2" },
      { slug: "press-3", date: "2026-05-11", image: "/images/press/serenity-hills.jpg",
        title: "For decades, Emaar has shaped some of the world's most recognisable landmarks.", href: "/press-releases/press-3" },
      { slug: "press-4", date: "2026-05-11", image: "/images/press/serenity-hills.jpg",
        title: "For decades, Emaar has shaped some of the world's most recognisable landmarks.", href: "/press-releases/press-4" },
      { slug: "press-5", date: "2026-05-11", image: "/images/press/serenity-hills.jpg",
        title: "For decades, Emaar has shaped some of the world's most recognisable landmarks.", href: "/press-releases/press-5" },
      { slug: "press-6", date: "2026-05-11", image: "/images/press/serenity-hills.jpg",
        title: "For decades, Emaar has shaped some of the world's most recognisable landmarks.", href: "/press-releases/press-6" },
    ],
  },
    converse: {
    id: "converse",
    title: "The journey begins with a conversation",
lede: "Explore a home or investment, begin a media conversation, propose a brand partnership or enquire about becoming a supplier. Our team will connect you with the people best placed to help.",    video: { src: "/videos/emaar-india-journey.mp4", poster: "/images/hero-poster.webp", label: "Emaar India building at night" },
    cta: { label: "Chat with us", href: "https://wa.me/911234567890", external: true, icon: "whatsapp" },
  },
  loader: {
  image: "/images/hero-poster.webp", // abhi placeholder, baad me video ka first frame
  alt: "",
  tagline: "130,900 Homes. And counting.",
},
items: [
  {
    title: "Emaar Broker Awards",
    by: "Find Your Happy | 2019",
    image: "/images/awards/awards-image1-320x415.jpg",
  },
  {
    title: "Company of the Year",
    by: "Maiden Property Management | 2018",
    image: "/images/awards/awards-image2-320x415.jpg",
  },
  {
    title: "Middle East's Leading Tourist Attraction",
    by: "World Travel Awards™ | 2017",
    image: "/images/awards/awards-burj-320x415.jpeg",
  },
  {
    title: "The Best Hotel Residences in the Middle East",
    by: "Haute Grandeur Global Awards | 2016",
    image: "/images/awards/5.ADDMH-Residence-Banner-1920x535_tcm113-71341-320x415.jpg",
  },
],
};