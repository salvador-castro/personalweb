// Generated from ../../services.ts by `npm run translate` (Portuguese). Edit the Spanish file instead.
// Content of the service landing pages (/servicios/[slug]).
// Prices are never written here: they come from ./pricing so they are updated in one place.
import {
  pricing,
  pricesForService,
  fromPrice,
  minPrice,
  pricesUpdatedText,
  type ServiceSlug,
} from "./pricing";
import { person, sobremi } from "./content";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ServicePage {
  slug: ServiceSlug;
  /** Short name for cards, nav and breadcrumbs */
  name: string;
  /** schema.org serviceType */
  serviceType: string;
  icon: string;
  title: string;
  description: string;
  headline: string;
  /** Direct answer shown right below the h1: what, for whom, how much */
  answer: string;
  audience: string[];
  includes: string[];
  timeline: string;
  /** Case study slugs from src/app/trabajos/projects */
  cases: string[];
  faq: FaqItem[];
  whatsappMessage: string;
  /** Optional extra content blocks rendered after "Qué incluye" */
  sections?: ServiceSection[];
}

export interface ServiceSection {
  title: string;
  intro?: string;
  items: { title: string; text: string }[];
}

const lowerFirst = (text: string) =>
  text.charAt(0).toLowerCase() + text.slice(1);
const upperFirst = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** "landing page desde $150.000 y página institucional (3 a 5 secciones) desde $375.000" */
function priceSentence(service: ServiceSlug): string {
  const parts = pricesForService(service).map(
    (item) => `${lowerFirst(item.label)} ${fromPrice(item.from)}`,
  );
  return parts.length > 1
    ? `${parts.slice(0, -1).join(", ")} e ${parts[parts.length - 1]}`
    : parts[0];
}

function priceFaq(
  question: string,
  service: ServiceSlug,
  detail: string,
): FaqItem {
  return {
    question,
    answer: `${upperFirst(priceSentence(service))} (${pricesUpdatedText.toLowerCase()}). ${detail} ${pricing.foreignNote}`,
  };
}

export const servicePages: ServicePage[] = [
  {
    slug: "paginas-web",
    name: "Sites",
    serviceType: "Criação e desenvolvimento de sites",
    icon: "globe",
    title: `Sites para pequenas empresas ${fromPrice(minPrice("paginas-web"))}`,
    description: `Landing pages ${fromPrice(minPrice("paginas-web"))} e sites institucionais sob medida: rápidos, adaptados ao celular e prontos para o Google. Feitos em Buenos Aires para pequenas empresas de qualquer lugar.`,
    headline: "Criação de sites para pequenas empresas e profissionais",
    answer: `Crio e desenvolvo sites sob medida para pequenas empresas, comércios e profissionais da Argentina, do Uruguai e de outros países: ${priceSentence("paginas-web")}. Cada site se adapta ao celular, carrega rápido, vem com SEO básico para aparecer no Google e tem contato direto pelo WhatsApp.`,
    audience: [
      "Comércios e lojas que precisam aparecer no Google e no mapa",
      "Profissionais: consultórios, escritórios, salões e barbearias",
      "Empreendimentos que lançam um produto, serviço ou evento",
      "Pequenas empresas sem site ou com um site antigo que não gera contatos",
    ],
    includes: [
      "Design sob medida com a identidade da sua marca",
      "Adaptado a celular, tablet e computador",
      "SEO técnico básico: títulos, descrições, sitemap e dados estruturados",
      "Botão de WhatsApp, formulário de contato e links para suas redes",
      "Mapa do Google, avaliações e medição de visitas",
      "Publicação no seu domínio e treinamento para usá-lo",
    ],
    timeline:
      "Uma landing page costuma ficar pronta em 1 a 2 semanas e um site institucional em 2 a 4 semanas, dependendo de quanto conteúdo (textos, fotos) é preciso preparar.",
    cases: ["mora-machado", "clapton-barberia", "dario-blanco", "arte-urbano", "be-orange"],
    faq: [
      priceFaq(
        "Quanto custa um site para uma pequena empresa?",
        "paginas-web",
        "O preço final depende da quantidade de seções, do conteúdo e das integrações de que você precisa.",
      ),
      {
        question:
          "Qual é a diferença entre uma landing page e um site institucional?",
        answer:
          "Uma landing page é uma única página focada em um objetivo concreto, por exemplo, que as pessoas falem com você pelo WhatsApp ou se inscrevam em um evento. Um site institucional tem várias seções (início, serviços, sobre, contato) para apresentar o negócio completo.",
      },
      {
        question: "Meu site vai aparecer no Google?",
        answer:
          "Sim. Cada site é entregue com SEO técnico básico (títulos, descrições, sitemap e dados estruturados) e eu ajudo você a cadastrá-lo no Google Search Console. Chegar aos primeiros resultados também depende do conteúdo e da concorrência no seu setor.",
      },
    ],
    whatsappMessage:
      "Olá, Salvador! Quero saber sobre um site para o meu negócio.",
  },
  {
    slug: "tiendas-online",
    name: "Lojas virtuais",
    serviceType: "Desenvolvimento de lojas virtuais (e-commerce)",
    icon: "grid",
    title: `Loja virtual para pequenas empresas ${fromPrice(minPrice("tiendas-online"))}`,
    description: `Lojas virtuais sob medida ${fromPrice(minPrice("tiendas-online"))}: catálogo, carrinho, Mercado Pago e painel para gerenciar produtos e pedidos. Para pequenas empresas.`,
    headline: "Lojas virtuais para negócios que querem vender todos os dias",
    answer: `Desenvolvo lojas virtuais sob medida ${fromPrice(minPrice("tiendas-online"))} para negócios da Argentina, do Uruguai e de outros países: catálogo de produtos, carrinho, pagamentos com Mercado Pago e um painel de administração para cadastrar produtos, acompanhar pedidos e gerenciar clientes sem depender de ninguém.`,
    audience: [
      "Comércios que hoje vendem pelo WhatsApp ou Instagram e querem organizar os pedidos",
      "Negócios com loja física que querem vender também pela internet",
      "Marcas que preferem uma loja própria em vez de uma plataforma com mensalidade",
      "Pequenas empresas com catálogos grandes, combos e promoções",
    ],
    includes: [
      "Catálogo com categorias, busca e filtros",
      "Carrinho e checkout com Mercado Pago",
      "Painel para gerenciar produtos, preços, estoque e pedidos",
      "Promoções, combos e descontos em destaque",
      "Contas de cliente com histórico de compras",
      "Relatórios exportáveis para Excel ou PDF",
    ],
    timeline:
      "Uma loja virtual costuma levar de 4 a 6 semanas, dependendo da quantidade de produtos, dos meios de pagamento e das integrações de que você precisa.",
    cases: ["la-vaca-roja"],
    faq: [
      priceFaq(
        "Quanto custa uma loja virtual?",
        "tiendas-online",
        "O preço final depende da quantidade de produtos, dos meios de pagamento e das funções do painel.",
      ),
      {
        question: "Quais meios de pagamento a loja pode aceitar?",
        answer:
          "A loja se integra ao Mercado Pago, que permite receber com cartões de crédito e débito, saldo em conta e outros meios. Também é possível oferecer transferência ou pagamento na loja física.",
      },
      {
        question: "Posso cadastrar e editar os produtos eu mesmo?",
        answer:
          "Sim. A loja inclui um painel de administração para cadastrar produtos, mudar preços e estoque, montar promoções e acompanhar o status de cada pedido, sem conhecimentos técnicos.",
      },
    ],
    whatsappMessage:
      "Olá, Salvador! Quero saber sobre uma loja virtual para o meu negócio.",
  },
  {
    slug: "sistemas-de-turnos",
    name: "Sistemas de agendamento",
    serviceType: "Desenvolvimento de sistemas de agendamento e reservas online",
    icon: "calendar",
    title: `Sistema de agendamento online sob medida ${fromPrice(minPrice("sistemas-de-turnos"))}`,
    description: `Sistemas de agendamento online ${fromPrice(minPrice("sistemas-de-turnos"))} para consultórios, barbearias e profissionais: reservas 24/7, lembretes pelo WhatsApp e painel de gestão.`,
    headline:
      "Sistema de agendamento online para consultórios, salões e profissionais",
    answer: `Desenvolvo sistemas de agendamento online sob medida ${fromPrice(minPrice("sistemas-de-turnos"))} para consultórios, centros médicos, barbearias, salões e profissionais: seus clientes agendam sozinhos 24 horas por dia, recebem lembretes automáticos pelo WhatsApp ou e-mail e você gerencia agenda, profissionais e serviços em um painel.`,
    audience: [
      "Consultórios e centros médicos com vários profissionais ou unidades",
      "Barbearias, cabeleireiros e centros de estética",
      "Profissionais que hoje marcam horários manualmente pelo WhatsApp",
      "Negócios que precisam de comissões, estatísticas ou programas de fidelidade",
    ],
    includes: [
      "Agendamento online 24/7 pelo celular",
      "Confirmações e lembretes automáticos pelo WhatsApp e e-mail",
      "Agenda por profissional, unidade e serviço",
      "Funções e permissões: administração, recepção e profissionais",
      "Estatísticas, comissões e histórico de clientes",
      "Integração com o seu site",
    ],
    timeline:
      "Um sistema de agendamento costuma levar de 4 a 8 semanas, dependendo da quantidade de unidades, profissionais e automações.",
    cases: ["sistema-turnos-sfi", "turnos-clapton"],
    faq: [
      priceFaq(
        "Quanto custa um sistema de agendamento online?",
        "sistemas-de-turnos",
        "O preço final depende da quantidade de unidades, profissionais, notificações e relatórios.",
      ),
      {
        question: "Os lembretes podem ser enviados pelo WhatsApp?",
        answer:
          "Sim. O sistema envia confirmações e lembretes automáticos pelo WhatsApp, usando a API oficial do WhatsApp Business, e por e-mail.",
      },
      {
        question: "Serve para vários profissionais ou unidades?",
        answer:
          "Sim. É possível gerenciar vários profissionais, unidades e serviços, cada um com sua agenda, e dar a cada usuário permissões de acordo com sua função.",
      },
    ],
    whatsappMessage:
      "Olá, Salvador! Quero saber sobre um sistema de agendamento online.",
  },
  {
    slug: "sistemas-a-medida",
    name: "Sistemas sob medida",
    serviceType: "Desenvolvimento de software e sistemas web sob medida",
    icon: "document",
    title: "Sistema de gestão sob medida para pequenas empresas",
    description: `Sistemas de gestão sob medida ${fromPrice(minPrice("sistemas-a-medida"))}: gestão interna, painéis de administração, SaaS e automações para pequenas empresas da Argentina, do Uruguai e de outros países.`,
    headline: "Sistemas sob medida e de gestão para pequenas empresas",
    answer: `Desenvolvo sistemas web sob medida ${fromPrice(minPrice("sistemas-a-medida"))} para pequenas empresas da Argentina, do Uruguai e de outros países que precisam organizar sua operação: sistemas de gestão interna, painéis de administração, produtos SaaS e automações que substituem planilhas e tarefas manuais.`,
    audience: [
      "Pequenas empresas que controlam a operação em planilhas de Excel",
      "Negócios que precisam de um painel para pedidos, estoque, clientes ou comissões",
      "Empreendedores que querem lançar um produto SaaS",
      "Empresas que querem automatizar tarefas repetitivas e integrar suas ferramentas",
    ],
    includes: [
      "Levantamento do processo e proposta de escopo por etapas",
      "Painel web com usuários, funções e permissões",
      "Dashboards com métricas e relatórios exportáveis",
      "Integrações com Mercado Pago, WhatsApp e e-mail, e emissão de nota fiscal eletrônica argentina pela ARCA se o seu sistema precisar",
      "Automações e tarefas agendadas",
      "Colocação em produção e suporte posterior",
    ],
    timeline:
      "Depende do escopo. O trabalho é feito por etapas: uma primeira versão utilizável costuma ficar pronta em 4 a 8 semanas e depois as melhorias são adicionadas.",
    cases: ["turnos-clapton", "sistema-turnos-sfi", "la-vaca-roja", "mora-machado", "whatsapp-group"],
    sections: [
      {
        title: "Que tipo de sistemas eu desenvolvo",
        intro:
          "Cada sistema é projetado em torno do processo real do negócio. Estes são os mais comuns, todos com casos em produção:",
        items: [
          {
            title: "Gestão interna e comissões",
            text: "Turnos Clapton: painel com funções para administração, recepção e barbeiros, comissões calculadas automaticamente, estatísticas e histórico de clientes.",
          },
          {
            title: "Agenda e notificações automáticas",
            text: "Salud Femenina Integral: reservas, controle de acesso por função e lembretes automáticos por WhatsApp e e-mail com tarefas agendadas.",
          },
          {
            title: "Pedidos, estoque e clientes",
            text: "La Vaca Roja: painel de administração para produtos, preços, pedidos e usuários, conectado à loja virtual e ao Mercado Pago.",
          },
          {
            title: "Conteúdo autogerenciável",
            text: "Mora Machado Construcciones: painel próprio para cadastrar obras, fotos e vídeos sem mexer em código, com servidor próprio e backups diários.",
          },
          {
            title: "Automações",
            text: "Bots e tarefas agendadas que substituem trabalho manual repetitivo, como a criação em massa de grupos de WhatsApp a partir de uma planilha.",
          },
        ],
      },
      {
        title: "Como é feito o orçamento de um sistema sob medida",
        intro: `Para que o preço seja previsível, o projeto é dividido em etapas curtas. A primeira etapa, ${fromPrice(minPrice("sistemas-a-medida"))}, já entrega uma versão utilizável.`,
        items: [
          {
            title: "1. Levantamento gratuito",
            text: "Uma conversa para entender como você trabalha hoje: quais planilhas usa, quem faz cada tarefa e onde se perde tempo.",
          },
          {
            title: "2. Proposta por escrito",
            text: "Escopo, prazos e preço fechados para a primeira etapa, com as melhorias possíveis para depois já identificadas.",
          },
          {
            title: "3. Primeira versão em 4 a 8 semanas",
            text: "Com o essencial funcionando e avanços que você pode testar toda semana. Seus dados reais são carregados e sua equipe é treinada.",
          },
          {
            title: "4. Melhorias por etapas",
            text: "Depois que estiver em uso, são adicionadas integrações, relatórios ou automações de acordo com o que o negócio realmente precisa.",
          },
        ],
      },
    ],
    faq: [
      priceFaq(
        "Quanto custa um sistema sob medida?",
        "sistemas-a-medida",
        "O preço final depende do escopo; projetos grandes são orçados por etapas.",
      ),
      {
        question: "O que é um sistema sob medida e quando vale a pena?",
        answer:
          "É um software web feito para o processo do seu negócio, em vez de adaptar o negócio a uma ferramenta genérica. Vale a pena quando as planilhas ou os sistemas prontos já não dão conta, ou quando você paga várias ferramentas que não se integram entre si.",
      },
      {
        question: "Sistema sob medida ou sistema pronto?",
        answer:
          "Um sistema pronto vale a pena se o seu processo é padrão e a ferramenta o cobre por completo. Um sob medida vale a pena quando você acaba adaptando o negócio à ferramenta, paga várias assinaturas que não conversam entre si ou continua resolvendo tudo no Excel fora do sistema.",
      },
      {
        question: "Quanto tempo leva para um sistema de gestão ficar pronto?",
        answer:
          "Uma primeira versão utilizável costuma ficar pronta em 4 a 8 semanas. Depois, as melhorias são adicionadas por etapas: assim você começa a usar rápido e não paga por funções que ainda não sabe se vai precisar.",
      },
      {
        question: "Você trabalha com empresas fora de Buenos Aires?",
        answer:
          "Sim. Estou na Cidade de Buenos Aires, mas trabalho remotamente com empresas de toda a Argentina, do Uruguai e de outros países: por exemplo, o Turnos Clapton é para uma barbearia de Villa María, Córdoba.",
      },
      {
        question: "É possível integrar a emissão de nota fiscal eletrônica ao sistema?",
        answer:
          "Sim, como funcionalidade opcional: se o seu sistema precisar, ele pode emitir comprovantes eletrônicos argentinos pelos serviços web da ARCA (antiga AFIP). Não vem incluída em todos os sistemas; isso é definido na proposta. É algo diferente da nota pelo meu trabalho, que sempre é uma \"Factura C\".",
      },
    ],
    whatsappMessage:
      "Olá, Salvador! Quero saber sobre um sistema sob medida para o meu negócio.",
  },
];

/** Last change to the copy of the service pages (prices have their own date in ./pricing) */
export const servicePagesUpdatedAt = "2026-11-18";

export function getServicePage(slug: string): ServicePage | undefined {
  return servicePages.find((page) => page.slug === slug);
}

export const servicePath = (slug: ServiceSlug) => `/servicios/${slug}`;

export const invoiceNote: string =
  "Sim. Sempre emito nota (\"Factura C\" argentina) por todos os trabalhos.";

const allPricesSentence = pricing.items
  .map((item) => `${lowerFirst(item.label)} ${fromPrice(item.from)}`)
  .join(", ");

/** General questions, shown on /servicios (with FAQPage markup) and summarized on the home page */
export const generalFaq: FaqItem[] = [
  {
    question: "Quanto custa um site, uma loja virtual ou um sistema?",
    answer: `${upperFirst(allPricesSentence)} (${pricesUpdatedText.toLowerCase()}, em pesos argentinos). O preço final depende do escopo e eu envio por escrito antes de começar. ${pricing.foreignNote}`,
  },
  {
    question: "Você trabalha com clientes de outros países?",
    answer: `Sim. Trabalho com pequenas empresas da Argentina e do Uruguai e também com clientes de outros países, de forma remota: reuniões por videochamada e acompanhamento pelo WhatsApp. ${pricing.foreignNote}`,
  },
  {
    question: "Onde você está e como trabalha?",
    answer:
      "Estou na Cidade de Buenos Aires, Argentina. As reuniões são preferencialmente virtuais, por videochamada, então trabalho da mesma forma com clientes de todo o país e do exterior. Se você estiver em Buenos Aires, também podemos marcar uma reunião presencial.",
  },
  {
    question: "Você emite nota fiscal?",
    answer: invoiceNote,
  },
  {
    question: "Quanto tempo leva para ficar pronto?",
    answer:
      "Uma landing page costuma ficar pronta em 1 a 2 semanas, um site institucional em 2 a 4, uma loja virtual em 4 a 6 e um sistema de agendamento ou sob medida em 4 a 8 semanas. O prazo exato fica definido na proposta.",
  },
  {
    question: "Como é o processo de trabalho?",
    answer:
      "Primeiro temos uma conversa gratuita para entender o seu negócio. Depois envio uma proposta por escrito com escopo, prazos e preço. Durante o desenvolvimento você acompanha avanços reais e, no final, eu treino você para usar o seu site ou sistema.",
  },
  {
    question: "Você oferece manutenção depois da entrega?",
    answer:
      "Sim. Depois da entrega fico disponível para suporte, atualizações e novas funcionalidades. A manutenção mensal é orçada de acordo com o que cada projeto precisa.",
  },
  {
    question: "Como entro em contato?",
    answer: `Pelo WhatsApp no ${person.phone}, por e-mail em ${person.email} ou agendando uma chamada de 30 minutos em ${sobremi.calendar.link}.`,
  },
];
