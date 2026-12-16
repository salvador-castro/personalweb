// Generated from ../../content.js by `npm run translate` (Portuguese). Edit the Spanish file instead.
import { fromPrice, minPrice } from './pricing'
import { LocalLink } from '@/i18n/LocalLink'

const person = {
  firstName: 'Salvador',
  lastName: 'Castro',
  get name () {
    return `${this.firstName} ${this.lastName}`
  },
  role: 'Desenvolvedor web freelancer',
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
  languages: ['Espanhol', 'Inglês']
}

const newsletter = {
  display: true,
  title: <>Assine a newsletter de {person.firstName}</>,
  description: (
    <>
      Receba ideias novas sobre desenvolvimento, design e tecnologia direto
      na sua caixa de entrada. Sem spam: só conteúdo útil, inspiração real e
      aprendizados que você pode aplicar.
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
  label: 'Início',
  title: `Desenvolvedor web freelancer em Buenos Aires | ${person.name}`,
  description: `Sites, lojas virtuais e sistemas sob medida para pequenas e médias empresas da Argentina, do Uruguai e de outros países. Desenvolvimento freelancer a partir de Buenos Aires, landing pages ${fromPrice(
    minPrice()
  )}.`,
  headline: <>Desenvolvedor web freelancer em Buenos Aires para pequenas empresas</>,
  featured: {
    display: true,
    title: (
      <>
        Caso de sucesso: <strong className='ml-4'>Clapton Barbershop</strong>
      </>
    ),
    href: '/trabajos/clapton-barberia'
  },
  subline: (
    <>
      Crio sites, lojas virtuais, sistemas de agendamento online e sistemas de
      gestão sob medida para comércios, profissionais e pequenas empresas que
      querem vender mais e receber mais agendamentos pela internet.
    </>
  )
}

const sobremi = {
  path: '/sobre-mi',
  // Last content change, used as the sitemap lastmod
  updatedAt: '2026-10-23',
  label: 'Sobre mim',
  title: `Sobre mim – ${person.name}, desenvolvedor web freelancer`,
  description: `Sou ${person.name}, desenvolvedor web freelancer em Buenos Aires. Faço sites, lojas virtuais e sistemas sob medida para pequenas empresas da Argentina, do Uruguai e de outros países.`,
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
    title: 'Introdução',
    description: (
      <>
        <p>
          Sou Salvador Castro, desenvolvedor web freelancer para pequenas
          empresas, com base em Buenos Aires, Argentina. Crio e desenvolvo
          sites, lojas virtuais, sistemas de agendamento e sistemas sob medida
          para comércios, profissionais e empresas que querem conquistar mais
          clientes pela internet: sites rápidos, pensados para o celular e para
          aparecer no Google, com contato direto pelo WhatsApp.
        </p>
        <p>
          Trabalhei com barbearias e salões de beleza, um açougue com loja
          virtual, um centro médico que gerencia seus agendamentos online e
          eventos no Uruguai. Você pode ver esses projetos em{' '}
          <LocalLink href='/trabajos'>Trabalhos</LocalLink> ou conhecer o que eu
          faço e quanto custa em <LocalLink href='/servicios'>Serviços</LocalLink>.
        </p>
        <p>
          Paralelamente, estudo Engenharia de Sistemas de Informação na UTN e
          trabalho na Legislatura da Cidade de Buenos Aires, onde desenvolvo
          interfaces com React, Next.js e Tailwind para sistemas internos, depois
          de ter cuidado do Help Desk. Essa trajetória combina design,
          desenvolvimento e suporte, e é a base com que trabalho em cada
          projeto.
        </p>
      </>
    )
  },
  trabajos: {
    display: true,
    title: 'Experiência profissional',
    experiences: [
      {
        company: 'Legislatura da Cidade de Buenos Aires',
        timeframe: 'Dez. 2022 - Atual',
        roles: [
          {
            role: 'Frontend Developer / Set. 2025 – Atual',
            achievements: [
              <>
                Desenvolvimento de interfaces modernas com React, Next.js e
                Tailwind para os sistemas internos da instituição.
              </>,
              <>
                Implementação de componentes reutilizáveis, otimização de
                desempenho e construção de dashboards administrativos.
              </>
            ]
          },
          {
            role: 'Help Desk / Dez. 2022 – Dez. 2025',
            achievements: [
              <>
                Instalação e ativação de programas, manutenção preventiva de
                redes e resolução de incidentes para garantir o funcionamento
                ideal dos sistemas.
              </>,
              <>
                Conserto de PCs, instalação de equipamentos e impressoras em rede
                e supervisão do funcionamento dos dispositivos da instituição.
              </>
            ]
          }
        ],

        images: []
      },
      {
        company: 'Netuy Uruguay',
        timeframe: 'Jun. 2021 - Set. 2021',
        role: 'Help Desk',
        achievements: [
          <>
            Suporte técnico remoto, testes unitários de sistemas e suporte no
            uso do WordPress, garantindo o bom funcionamento das plataformas
            digitais.
          </>
        ],
        images: []
      }
    ]
  },
  studies: {
    display: true,
    title: 'Formação acadêmica',
    institutions: [
      {
        name: 'Universidade Tecnológica Nacional (UTN FRBA)',
        description: (
          <>
            Estudante de Engenharia de Sistemas de Informação (2016 - atual).
          </>
        )
      },
      {
        name: 'Centro de e-Learning UTN FRBA',
        description: (
          <>
            <strong>Programação Web Full Stack</strong> (set. 2019 - dez. 2019)
            — Nota: 8,50
            <br />
            <strong>Diploma em Python</strong> (mai. 2020 - nov. 2020) — Nota:
            Aprovado
            <br />
            <strong>Especialista Universitário em Hacking Ético</strong> (fev.
            2020 - set. 2020) — Nota: Excelente
            <br />
            <strong>Diploma em Business Intelligence</strong> (jun. 2020 - set.
            2020) — Nota: Aprovado
            <br />
            <strong>PHP e MySQL Inicial</strong> (nov. 2020 - jan. 2021) —
            Nota: Excelente
            <br />
            <strong>Liderança Estratégica</strong> (jun. 2020 - ago. 2020) —
            Nota: Muito Boa
            <br />
            <strong>Fundamentos de Liderança e Coaching</strong> (mai. 2020 -
            jul. 2020) — Nota: Aprovado
            <br />
            <strong>Oratória, persuasão e comunicação eficaz</strong> (abr.
            2020 - mai. 2020) — Nota: Muito Boa
            <br />
            <strong>Operador de Excel 2016 – Inicial</strong> (set. 2019 - nov.
            2019) — Nota: 6
            <br />
            <strong>Montagem e Conserto de PC</strong> (set. 2019 - dez. 2019)
            — Nota: 7
            <br />
            <strong>Curso básico de Perito Judicial em Informática</strong>
            (jun. 2020 - out. 2020) — Nota: Bom
            <br />
            <strong>Professional Webmaster</strong> (out. 2022 - mar. 2023) —
            Nota: Aprovado
          </>
        )
      }
    ]
  },
  technical: {
    display: true,
    title: 'Tecnologias que uso',
    skills: [
      {
        title: '🎨 Frontend',
        description: (
          <>
            Trabalho com tecnologias modernas de frontend como JavaScript, Vue,
            React, Bootstrap e Tailwind para construir interfaces dinâmicas,
            responsivas e modernas.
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
            Uso PHP com Laravel, Python com Django ou Flask e bancos de dados
            como MySQL para desenvolver APIs robustas e sistemas escaláveis.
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
        title: '🧰 Ferramentas e bibliotecas',
        description: (
          <>
            Conto com ferramentas essenciais como Git, Node.js e Selenium e
            bibliotecas como PHPMailer e Twig para automação, envio de e-mails e
            templates.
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
  title: `Notícias e Tendências Tech`,
  metaTitle: `Blog de tecnologia: notícias e guias práticos 2026`,
  description: `Atualidade tecnológica com novidades, lançamentos, tendências e ferramentas verificadas para ficar em dia com o mundo digital, escrita da Argentina.`
}

const trabajos = {
  path: '/trabajos',
  label: 'Trabalhos',
  title: `Casos de sucesso: sites e sistemas para pequenas empresas`,
  headline: 'Casos de sucesso',
  description: `Projetos reais: sites para barbearias e salões, loja virtual para um açougue, sistemas de agendamento e sites de eventos na Argentina e no Uruguai.`
}

const servicios = {
  path: '/servicios',
  label: 'Serviços',
  title: `Desenvolvimento web para pequenas empresas: serviços e preços 2026`,
  description: `Landing pages, sites institucionais, lojas virtuais, sistemas de agendamento e sistemas sob medida para pequenas empresas da Argentina, do Uruguai e de outros países, ${fromPrice(
    minPrice()
  )}.`,
  hero: {
    title: 'Serviços de desenvolvimento web para o seu negócio',
    subline: (
      <>
        Trabalho com comércios, profissionais e pequenas empresas que precisam
        de uma presença digital que realmente traga clientes: mais
        agendamentos, mais vendas, mais contatos.
      </>
    )
  },
  offerings: [
    {
      slug: 'paginas-web',
      icon: 'globe',
      title: 'Sites e landing pages',
      tagline: 'Seu negócio online e bem apresentado',
      description:
        'Um site sob medida para mostrar seus serviços, gerar confiança e transformar visitas em contatos pelo WhatsApp ou formulário.',
      features: [
        'Design sob medida para a sua marca',
        'Otimizado para celular',
        'Botão de contato direto pelo WhatsApp',
        'SEO básico para aparecer no Google'
      ],
      caseStudy: {
        label: 'Ver caso: Clapton Barbershop',
        href: '/trabajos/clapton-barberia'
      }
    },
    {
      slug: 'sistemas-de-turnos',
      icon: 'calendar',
      title: 'Sistemas de agendamento e reservas',
      tagline: 'Menos mensagens, agenda mais organizada',
      description:
        'Plataformas de reserva online para salões, consultórios e profissionais, com agenda, lembretes automáticos e painel de administração.',
      features: [
        'Agenda online 24/7',
        'Notificações automáticas por WhatsApp e e-mail',
        'Painel de administração de agendamentos e profissionais',
        'Controle de acesso por função'
      ],
      caseStudy: {
        label: 'Ver caso: Salud Femenina Integral',
        href: '/trabajos/sistema-turnos-sfi'
      }
    },
    {
      slug: 'tiendas-online',
      icon: 'grid',
      title: 'Lojas virtuais',
      tagline: 'Venda todos os dias, não só quando a loja está aberta',
      description:
        'Lojas virtuais com catálogo, carrinho e pagamentos integrados, além de um painel para você mesmo gerenciar produtos, pedidos e clientes.',
      features: [
        'Catálogo e carrinho de compras',
        'Pagamentos com Mercado Pago',
        'Painel de administração de produtos e pedidos',
        'Gestão de usuários e estoque'
      ],
      caseStudy: {
        label: 'Ver caso: La Vaca Roja',
        href: '/trabajos/la-vaca-roja'
      }
    },
    {
      slug: 'sistemas-a-medida',
      icon: 'document',
      title: 'Sistemas sob medida',
      tagline: 'Gestão, painéis e SaaS sem planilhas',
      description:
        'Sistemas web para organizar a operação da sua empresa: gestão interna, painéis de administração, produtos SaaS e automações.',
      features: [
        'Painel com usuários, funções e permissões',
        'Dashboards e relatórios exportáveis',
        'Integrações: Mercado Pago, WhatsApp e nota fiscal eletrônica argentina (opcional)',
        'Automações e tarefas agendadas'
      ],
      caseStudy: {
        label: 'Ver caso: Turnos Clapton',
        href: '/trabajos/turnos-clapton'
      }
    },
    {
      slug: 'mantenimiento',
      icon: 'refresh',
      title: 'Manutenção e Melhorias',
      tagline: 'Já tem um site? Vamos fazê-lo crescer',
      description:
        'Melhorias de desempenho e SEO, novas funcionalidades ou redesign de sites existentes, com suporte contínuo.',
      features: [
        'Auditoria de desempenho e SEO',
        'Novas funcionalidades sob medida',
        'Correção de erros e atualizações',
        'Suporte contínuo'
      ],
      caseStudy: null
    }
  ],
  process: [
    {
      title: 'Conversa inicial gratuita',
      description: 'Você me conta o que o seu negócio precisa e avaliamos se combinamos.'
    },
    {
      title: 'Proposta clara',
      description:
        'Você recebe escopo, prazos e orçamento por escrito, sem letras miúdas.'
    },
    {
      title: 'Desenvolvimento com acompanhamento',
      description:
        'Você acompanha avanços reais durante todo o processo, não só no final.'
    },
    {
      title: 'Entrega e suporte',
      description:
        'Eu treino você para usar o seu sistema e fico disponível para melhorias futuras.'
    }
  ],
  cta: {
    title: 'Você tem um negócio e quer vender ou agendar mais pela internet?',
    subline: 'Me conte o que você precisa e eu envio um orçamento sem compromisso.',
    whatsappLabel: 'Fale comigo no WhatsApp',
    whatsappHref: waLink(
      'Olá, Salvador! Vi o seu site e gostaria de conversar sobre um projeto para o meu negócio.'
    ),
    calendarLabel: 'Agendar uma chamada'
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
