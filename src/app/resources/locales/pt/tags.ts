// Generated from ../../tags.ts by `npm run translate` (Portuguese). Edit the Spanish file instead.
// Copy for the blog tag pages (/blog/tag/[tag]): a unique meta description and a short intro,
// so indexable tag pages are more than a list of links. Keyed by tag slug (see utils/tags.ts).
export interface TagContent {
  /** <title> (<= 60 characters) */
  title: string;
  /** Meta description (120-160 characters) */
  description: string;
  /** Intro paragraphs; Markdown-style links are not parsed, use plain text */
  intro: string[];
}

export const tagContent: Record<string, TagContent> = {
  ciberseguridad: {
    title: "Cibersegurança: guias contra golpes e invasões (2026)",
    description:
      "Guias de cibersegurança da Argentina: como identificar phishing, SIM swap e golpes pelo WhatsApp, proteger suas senhas e o que fazer se você for invadido.",
    intro: [
      "Artigos práticos para proteger suas contas, seu celular e seu dinheiro: como reconhecer um e-mail de phishing ou um golpe com QR code, o que fazer se clonaram seu WhatsApp ou roubaram seu celular e como configurar a verificação em duas etapas, as passkeys e um gerenciador de senhas.",
      "Também analiso os ciberataques e vazamentos que afetam usuários e empresas na Argentina: o que se sabe, o que não se sabe e o que fazer em cada caso.",
      "Se você tem uma pequena empresa, há artigos pensados para você: ransomware, backups com a regra 3-2-1 e quais dados não colar em ferramentas de IA.",
    ],
  },
  "inteligencia-artificial": {
    title: "Inteligência artificial: guias e novidades",
    description:
      "O que a inteligência artificial já consegue fazer e como usá-la bem: ChatGPT, Gemini e Claude comparados, agentes, prompts, alucinações e impacto no trabalho.",
    intro: [
      "Guias para usar a inteligência artificial com critério: as diferenças reais entre ChatGPT, Gemini e Claude, como escrever prompts melhores, por que a IA alucina e como medir se ela realmente economiza seu tempo.",
      "Também acompanho como a IA está mudando o trabalho: os agentes que já executam tarefas sozinhos, as profissões mais em risco, os filtros automáticos de currículos e os limites legais sobre direitos autorais e dados pessoais.",
    ],
  },
  tecnologia: {
    title: "Tecnologia: guias práticos, preços e novidades",
    description:
      "Tecnologia do dia a dia na Argentina: preços de lançamentos, celulares, PCs, apps, quedas de serviços e guias passo a passo para resolver problemas.",
    intro: [
      "Artigos para entender e resolver a tecnologia de todos os dias: quanto custam os lançamentos na Argentina com impostos, como liberar espaço no Gmail ou no Windows, o que fazer quando a bateria do celular dura pouco e qual caixa de som ou dispositivo vale a pena comprar.",
      "Quando um grande serviço cai, como o Outlook, a nuvem da Amazon ou os bancos, explico o que aconteceu e o que fazer enquanto isso.",
    ],
  },
  sociedad: {
    title: "Tecnologia e sociedade: trabalho em TI, educação e exclusão",
    description:
      "Como a tecnologia muda o trabalho e a vida na Argentina: salários em TI, primeiro emprego júnior e trainee, freelance, celulares na sala de aula e exclusão digital.",
    intro: [
      "Artigos sobre o lado humano da tecnologia: como conseguir o primeiro emprego em TI, o que significam júnior e trainee, quanto se ganha em TI na Argentina e como negociar o salário, e os prós e contras de trabalhar como freelancer.",
      "Também analiso debates públicos com dados: a exclusão digital, os celulares nas escolas, as redes sociais e os menores e a hiperconectividade no trabalho.",
    ],
  },
  productividad: {
    title: "Produtividade digital: métodos que funcionam de verdade",
    description:
      "Métodos de produtividade digital com base em evidências: caixa de entrada zero, multitarefa, reuniões, abas, ergonomia e ferramentas para organizar o trabalho.",
    intro: [
      "Métodos concretos para trabalhar melhor com o computador e o celular: caixa de entrada zero, como organizar abas e arquivos, qual plataforma usar para organizar uma equipe e como recuperar horas de reuniões que poderiam ser uma mensagem.",
      "Cada artigo revisa o que dizem as evidências, para separar os hábitos que funcionam dos que só parecem bons.",
    ],
  },
  movilidad: {
    title: "Mobilidade em Buenos Aires: transporte, Ecobici e tecnologia",
    description:
      "Como se locomover em Buenos Aires e na Argentina: preços da Ecobici, melhores apps de transporte, ônibus elétricos, semáforos inteligentes e carros elétricos.",
    intro: [
      "Tudo o que está mudando na forma de se locomover pela cidade: quanto custa a Ecobici e como usá-la, qual app de transporte vale a pena para ônibus, metrô ou trem e quantos ônibus elétricos realmente circulam.",
      "Também acompanho a tecnologia aplicada ao trânsito e ao transporte na Argentina, como semáforos inteligentes, tarifa por distância, pagamento com cartão em táxis e carros elétricos, com dados oficiais e fontes em cada artigo.",
    ],
  },
  musica: {
    title: "Música e tecnologia: streaming, preços e novidades",
    description:
      "Música e tecnologia na Argentina: quanto custa cada serviço de streaming, qual soa melhor, quanto os artistas recebem e novidades do Spotify.",
    intro: [
      "Artigos sobre como ouvimos música hoje: preços do Spotify, YouTube Music, Apple Music, Deezer e dos demais na Argentina, com impostos, a qualidade de áudio de cada um e quanto chega aos artistas.",
    ],
  },
  "semana-tech-ba": {
    title: "Semana Tech BA: eventos de tecnologia em Buenos Aires",
    description:
      "Eventos de tecnologia, inovação e criatividade em Buenos Aires: datas, programação e o que esperar da Tecweek, a Semana das Tecnologias Emergentes.",
    intro: [
      "Cobertura dos eventos de tecnologia na Cidade de Buenos Aires, como a Tecweek: datas, programação e os destaques.",
    ],
  },
};
