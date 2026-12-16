// Generated from ../../content.js by `npm run translate` (English). Edit the Spanish file instead.
import { fromPrice, minPrice } from './pricing'
import { LocalLink } from '@/i18n/LocalLink'

const person = {
  firstName: 'Salvador',
  lastName: 'Castro',
  get name () {
    return `${this.firstName} ${this.lastName}`
  },
  role: 'Freelance web developer',
  avatar: '/images/avatar.webp',
  email: 'salva@salvacastro.com.ar',
  github: 'https://github.com/salvador-castro/',
  linkedin: 'https://www.linkedin.com/in/salvador-castro95',
  x: 'https://x.com/salva_castro95',
  youtube: 'https://youtube.com/@salva.castro?si=iBf9iVOzOppCvVPP',
  whatsapp: '5491135655755',
  phone: '+54 9 11 3565-5755',
  // IANA time zone, used by the header clock
  location: 'America/Argentina/Buenos_Aires',
  city: 'Buenos Aires, Argentina',
  languages: ['Spanish', 'English']
}

const newsletter = {
  display: true,
  title: <>Join {person.firstName}'s newsletter</>,
  description: (
    <>
      Get fresh ideas about development, design and technology straight to
      your inbox. No spam: just useful content, real inspiration and lessons
      you can put into practice.
    </>
  )
}

const waLink = message =>
  `https://wa.me/${person.whatsapp}?text=${encodeURIComponent(message)}`

const social = [
  {
    name: 'GitHub',
    icon: 'github',
    link: person.github
  },
  {
    name: 'LinkedIn',
    icon: 'linkedin',
    link: person.linkedin
  },
  {
    name: 'X',
    icon: 'x',
    link: person.x
  },
  {
    name: 'YouTube',
    icon: 'youtube',
    link: person.youtube
  },
  {
    name: 'WhatsApp',
    icon: 'whatsapp',
    link: `https://wa.me/${person.whatsapp}`
  },
  {
    name: 'Email',
    icon: 'email',
    link: `mailto:${person.email}`
  }
]

const home = {
  path: '/',
  // Last content change of the home copy, used as the sitemap lastmod
  updatedAt: '2026-11-18',
  label: 'Home',
  title: `Freelance web developer in Buenos Aires | ${person.name}`,
  description: `Websites, online stores and custom software for small businesses in Argentina, Uruguay and beyond. Freelance development from Buenos Aires, landing pages ${fromPrice(
    minPrice()
  )}.`,
  headline: <>Freelance web developer in Buenos Aires for small businesses</>,
  featured: {
    display: true,
    title: (
      <>
        Success story: <strong className='ml-4'>Clapton Barbershop</strong>
      </>
    ),
    href: '/trabajos/clapton-barberia'
  },
  subline: (
    <>
      I design websites, online stores, online booking systems and custom
      management software for shops, professionals and small businesses that
      want to sell more and get more bookings online.
    </>
  )
}

const sobremi = {
  path: '/sobre-mi',
  // Last content change, used as the sitemap lastmod
  updatedAt: '2026-10-23',
  label: 'About',
  title: `About me – ${person.name}, freelance web developer`,
  description: `I'm ${person.name}, a freelance web developer in Buenos Aires. I build websites, online stores and custom software for small businesses in Argentina, Uruguay and other countries.`,
  tableOfContent: {
    display: true,
    subItems: false
  },
  avatar: {
    display: true
  },
  calendar: {
    display: true,
    link: 'https://cal.com/salvador-castro/30min'
  },
  intro: {
    display: true,
    title: 'Introduction',
    description: (
      <>
        <p>
          I'm Salvador Castro, a freelance web developer for small businesses
          based in Buenos Aires, Argentina. I design and build websites, online
          stores, booking systems and custom software for shops, professionals
          and companies that want to win more customers online: fast sites,
          built for mobile and to show up on Google, with direct contact over
          WhatsApp.
        </p>
        <p>
          I've worked with barbershops and beauty salons, a butcher shop with an
          online store, a medical center that manages its appointments online
          and events in Uruguay. You can see those projects in{' '}
          <LocalLink href='/trabajos'>Work</LocalLink> or find out what I do and
          what it costs in <LocalLink href='/servicios'>Services</LocalLink>.
        </p>
        <p>
          Alongside that, I study Information Systems Engineering at UTN and work
          at the Buenos Aires City Legislature, where I build interfaces with
          React, Next.js and Tailwind for internal systems, after previously
          running the Help Desk. That background combines design, development
          and support, and it's the foundation I bring to every project.
        </p>
      </>
    )
  },
  trabajos: {
    display: true,
    title: 'Work Experience',
    experiences: [
      {
        company: 'Buenos Aires City Legislature',
        timeframe: 'Dec. 2022 - Present',
        roles: [
          {
            role: 'Frontend Developer / Sep. 2025 – Present',
            achievements: [
              <>
                Building modern interfaces with React, Next.js and Tailwind for
                the institution's internal systems.
              </>,
              <>
                Reusable components, performance optimization and
                administrative dashboards.
              </>
            ]
          },
          {
            role: 'Help Desk / Dec. 2022 – Dec. 2025',
            achievements: [
              <>
                Software installation and activation, preventive network
                maintenance and incident resolution to keep systems running
                smoothly.
              </>,
              <>
                PC repair, installation of networked equipment and printers, and
                monitoring of the institution's devices.
              </>
            ]
          }
        ],

        images: []
      },
      {
        company: 'Netuy Uruguay',
        timeframe: 'Jun. 2021 - Sep. 2021',
        role: 'Help Desk',
        achievements: [
          <>
            Remote technical support, unit testing and WordPress support to
            keep digital platforms working properly.
          </>
        ],
        images: []
      }
    ]
  },
  studies: {
    display: true,
    title: 'Education',
    institutions: [
      {
        name: 'National Technological University (UTN FRBA)',
        description: (
          <>
            Information Systems Engineering student (2016 - present).
          </>
        )
      },
      {
        name: 'UTN FRBA e-Learning Center',
        description: (
          <>
            <strong>Full Stack Web Development</strong> (Sep. 2019 - Dec. 2019)
            — Grade: 8.50
            <br />
            <strong>Python Diploma</strong> (May 2020 - Nov. 2020) — Grade:
            Passed
            <br />
            <strong>University Expert in Ethical Hacking</strong> (Feb. 2020 -
            Sep. 2020) — Grade: Excellent
            <br />
            <strong>Business Intelligence Diploma</strong> (Jun. 2020 - Sep.
            2020) — Grade: Passed
            <br />
            <strong>Introduction to PHP and MySQL</strong> (Nov. 2020 - Jan.
            2021) — Grade: Excellent
            <br />
            <strong>Strategic Leadership</strong> (Jun. 2020 - Aug. 2020) —
            Grade: Very Good
            <br />
            <strong>Fundamentals of Leadership and Coaching</strong> (May 2020
            - Jul. 2020) — Grade: Passed
            <br />
            <strong>Public Speaking, Persuasion and Effective
            Communication</strong> (Apr. 2020 - May 2020) — Grade: Very Good
            <br />
            <strong>Excel 2016 Operator – Beginner</strong> (Sep. 2019 - Nov.
            2019) — Grade: 6
            <br />
            <strong>PC Assembly and Repair</strong> (Sep. 2019 - Dec. 2019) —
            Grade: 7
            <br />
            <strong>Basic Course in Computer Forensics Expert
            Witness</strong> (Jun. 2020 - Oct. 2020) — Grade: Good
            <br />
            <strong>Professional Webmaster</strong> (Oct. 2022 - Mar. 2023) —
            Grade: Passed
          </>
        )
      }
    ]
  },
  technical: {
    display: true,
    title: 'Technologies I use',
    skills: [
      {
        title: '🎨 Frontend',
        description: (
          <>
            I work with modern frontend technologies such as JavaScript, Vue,
            React, Bootstrap and Tailwind to build dynamic, responsive, modern
            interfaces.
          </>
        ),
        images: [
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg',
            alt: 'JavaScript',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vuejs/vuejs-original.svg',
            alt: 'Vue.js',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg',
            alt: 'React',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/bootstrap/bootstrap-original.svg',
            alt: 'Bootstrap',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.simpleicons.org/tailwindcss/06B6D4.svg',
            alt: 'Tailwind',
            width: 64,
            height: 64
          },
          {
            src: 'https://vite.dev/logo.svg',
            alt: 'Vite',
            width: 64,
            height: 64
          }
        ]
      },
      {
        title: '🧠 Backend',
        description: (
          <>
            I use PHP with Laravel, Python with Django or Flask, and databases
            such as MySQL to build robust APIs and scalable systems.
          </>
        ),
        images: [
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg',
            alt: 'PHP',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.simpleicons.org/laravel/FF2D20.svg',
            alt: 'Laravel',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
            alt: 'Python',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/django/django-plain.svg',
            alt: 'Django',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flask/flask-original.svg',
            alt: 'Flask',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg',
            alt: 'MySQL',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/symfony/symfony-original.svg',
            alt: 'Symfony',
            width: 64,
            height: 64
          }
        ]
      },
      {
        title: '🧰 Tools and libraries',
        description: (
          <>
            I rely on key tools such as Git, Node.js and Selenium, and libraries
            such as PHPMailer and Twig for automation, email and templating.
          </>
        ),
        images: [
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg',
            alt: 'Git',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg',
            alt: 'Node.js',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/selenium/selenium-original.svg',
            alt: 'Selenium',
            width: 64,
            height: 64
          },
          {
            src: 'https://user-images.githubusercontent.com/973783/46407973-3c5dbf80-c72e-11e8-947c-d1fdaaa28f73.png',
            alt: 'Twig',
            width: 64,
            height: 64
          },
          {
            src: 'https://cdn.worldvectorlogo.com/logos/phpmailer-1.svg',
            alt: 'PHPMailer',
            width: 64,
            height: 64
          },
          {
            src: 'https://img.icons8.com/ios-filled/100/database.png',
            alt: 'CRUD',
            width: 64,
            height: 64
          }
        ]
      }
    ]
  }
}

const blog = {
  path: '/blog',
  label: 'Blog',
  title: `Tech News and Trends`,
  metaTitle: `Tech blog: news and practical guides 2026`,
  description: `Tech news, launches, trends and verified tools to stay up to date with the digital world, written from Argentina.`
}

const trabajos = {
  path: '/trabajos',
  label: 'Work',
  title: `Case studies: websites and software for small businesses`,
  headline: 'Case studies',
  description: `Real projects: websites for barbershops and salons, an online store for a butcher shop, booking systems and event sites in Argentina and Uruguay.`
}

const servicios = {
  path: '/servicios',
  label: 'Services',
  title: `Web development for small businesses: services and prices 2026`,
  description: `Landing pages, business websites, online stores, booking systems and custom software for small businesses in Argentina, Uruguay and beyond, ${fromPrice(
    minPrice()
  )}.`,
  hero: {
    title: 'Web development services for your business',
    subline: (
      <>
        I work with shops, professionals and small businesses that need an
        online presence that actually brings in customers: more bookings, more
        sales, more inquiries.
      </>
    )
  },
  offerings: [
    {
      slug: 'paginas-web',
      icon: 'globe',
      title: 'Websites and landing pages',
      tagline: 'Your business, online and well presented',
      description:
        'A custom site to showcase your services, build trust and turn visits into inquiries over WhatsApp or a contact form.',
      features: [
        'Custom design for your brand',
        'Optimized for mobile',
        'Direct WhatsApp contact button',
        'Basic SEO to show up on Google'
      ],
      caseStudy: {
        label: 'See case: Clapton Barbershop',
        href: '/trabajos/clapton-barberia'
      }
    },
    {
      slug: 'sistemas-de-turnos',
      icon: 'calendar',
      title: 'Booking and appointment systems',
      tagline: 'Fewer messages, a tidier schedule',
      description:
        'Online booking platforms for salons, clinics and professionals, with a calendar, automatic reminders and an admin panel.',
      features: [
        '24/7 online booking',
        'Automatic WhatsApp and email notifications',
        'Admin panel for appointments and staff',
        'Role-based access control'
      ],
      caseStudy: {
        label: 'See case: Salud Femenina Integral',
        href: '/trabajos/sistema-turnos-sfi'
      }
    },
    {
      slug: 'tiendas-online',
      icon: 'grid',
      title: 'Online stores',
      tagline: 'Sell every day, not just when you open',
      description:
        'Online stores with a catalog, cart and integrated payments, plus a panel to manage products, orders and customers yourself.',
      features: [
        'Catalog and shopping cart',
        'Payments with Mercado Pago',
        'Admin panel for products and orders',
        'User and stock management'
      ],
      caseStudy: {
        label: 'See case: La Vaca Roja',
        href: '/trabajos/la-vaca-roja'
      }
    },
    {
      slug: 'sistemas-a-medida',
      icon: 'document',
      title: 'Custom software',
      tagline: 'Management, dashboards and SaaS without spreadsheets',
      description:
        'Web systems to organize how your business runs: internal management, admin panels, SaaS products and automations.',
      features: [
        'Panel with users, roles and permissions',
        'Dashboards and exportable reports',
        'Integrations: Mercado Pago, WhatsApp and electronic invoicing (optional)',
        'Automations and scheduled tasks'
      ],
      caseStudy: {
        label: 'See case: Turnos Clapton',
        href: '/trabajos/turnos-clapton'
      }
    },
    {
      slug: 'mantenimiento',
      icon: 'refresh',
      title: 'Maintenance and Improvements',
      tagline: 'Already have a website? Let\'s grow it',
      description:
        'Performance and SEO improvements, new features or a redesign of existing sites, with ongoing support.',
      features: [
        'Performance and SEO audit',
        'New custom features',
        'Bug fixes and updates',
        'Ongoing support'
      ],
      caseStudy: null
    }
  ],
  process: [
    {
      title: 'Free initial call',
      description: 'You tell me what your business needs and we see if we\'re a good fit.'
    },
    {
      title: 'A clear proposal',
      description:
        'You get scope, timeline and quote in writing, with no fine print.'
    },
    {
      title: 'Development you can follow',
      description:
        'You see real progress throughout the process, not just at the end.'
    },
    {
      title: 'Delivery and support',
      description:
        'I train you to use your system and stay available for future improvements.'
    }
  ],
  cta: {
    title: 'Do you run a business and want more sales or bookings online?',
    subline: 'Tell me what you need and I\'ll send you a no-obligation quote.',
    whatsappLabel: 'Message me on WhatsApp',
    whatsappHref: waLink(
      'Hi Salvador! I saw your website and I\'d like to ask about a project for my business.'
    ),
    calendarLabel: 'Book a call'
  }
}

export {
  person,
  social,
  newsletter,
  home,
  sobremi,
  blog,
  trabajos,
  servicios,
  waLink
}
