// Built-in content used while the API is unavailable or before the first
// save. It mirrors DEFAULT_SETTINGS in backend/src/settings-store.js.
export const DEFAULT_SITE_SETTINGS = {
  version: 1,
  profile: {
    fullName: 'Artur Macumba Paulo',
    brandName: 'artur',
    monogram: 'AP',
    role: {
      pt: 'Desenvolvedor Back-end',
      en: 'Back-end Developer',
    },
    field: {
      pt: 'Ciências da Computação',
      en: 'Computer Science',
    },
    location: 'Sequele, Icolo e Bengo · Angola',
    availability: {
      pt: 'Disponível para novos projetos',
      en: 'Available for new projects',
    },
  },
  hero: {
    greeting: {
      pt: 'Olá, sou',
      en: "Hello, I'm",
    },
    nameLine1: 'Artur Macumba',
    nameLine2: 'Paulo',
    description: {
      pt: 'Sou estudante de Ciências da Computação e desenvolvedor back-end. Trabalho com APIs e bases de dados e gosto de transformar necessidades do dia a dia em ferramentas simples de usar.',
      en: 'I am a Computer Science student and back-end developer. I work with APIs and databases, and enjoy turning everyday needs into tools that are straightforward to use.',
    },
    focus: 'Node.js · Express · MySQL',
  },
  about: {
    title: {
      pt: 'Perceber o problema antes',
      en: 'Understand the problem',
    },
    accent: {
      pt: 'de escrever código.',
      en: 'before writing code.',
    },
    paragraph1: {
      pt: 'Estudo Ciências da Computação e tenho formação técnica em Informática. Gosto de perceber como um problema acontece antes de pensar numa solução - sobretudo quando envolve APIs, dados e processos que podem ser simplificados.',
      en: 'I study Computer Science and have technical training in IT. I like to understand how a problem works before reaching for a solution - especially when APIs, data or everyday processes are involved.',
    },
    paragraph2: {
      pt: 'Nos projetos académicos e pessoais, trabalhei em ideias ligadas à gestão universitária, assiduidade escolar e venda de bilhetes. Na Epia Digital, fiz estágio em desenvolvimento back-end.',
      en: 'My academic and personal projects have explored university management, school attendance and ticket sales. I also completed a back-end development internship at Epia Digital.',
    },
  },
  contact: {
    email: 'arturpaulo929@gmail.com',
    phone: '+244929277043',
    phoneDisplay: '+244 929 277 043',
    location: 'Sequele, Icolo e Bengo · Angola',
  },
  social: {
    github: 'https://github.com/arturDev929?tab=repositories',
    instagram: 'https://www.instagram.com/arturpaulo929/',
    linkedin: 'https://www.linkedin.com/in/arturmacumbapaulo/',
  },
  footer: {
    text: {
      pt: 'Feito com intenção.',
      en: 'Built with intention.',
    },
  },
  seo: {
    title: {
      pt: 'Artur Macumba Paulo - Desenvolvedor Back-end',
      en: 'Artur Macumba Paulo - Back-end Developer',
    },
    description: {
      pt: 'Portfólio de Artur Macumba Paulo, desenvolvedor back-end. Projetos, competências, artigos e contacto.',
      en: 'Portfolio of Artur Macumba Paulo, back-end developer. Projects, skills, articles and contact.',
    },
  },
}
