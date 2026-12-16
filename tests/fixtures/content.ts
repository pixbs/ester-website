// The neutral words of the fixture in each language, which the browser tests look for. Nothing about Ester.
export const languages = ['en', 'de', 'zh'] as const
export type Language = (typeof languages)[number]

type Words = {
  // The first page.
  home: string
  body: string
  contact: string
  // Every other page.
  every: string
  title: string
  words: string
  button: string
  case: string
  note: string
  parts: [string, string]
  // A heading for each block that has one, which the browser tests look for.
  headings: Record<
    'topics' | 'cases' | 'roles' | 'lists' | 'entries' | 'story' | 'form' | 'next' | 'call',
    string
  >
  name: string
  labels: { email: string; message: string; text: string; select: string; checkbox: string }
  options: [string, string]
  send: string
  link: string
}

export const content: Record<Language, Words> = {
  en: {
    home: 'First page',
    body: 'Neutral text.',
    contact: 'Contact',
    every: 'Every block',
    title: 'A title',
    words: 'Neutral words that say nothing.',
    button: 'A button',
    case: 'Case',
    note: 'A note',
    parts: ['First part', 'Second part'],
    headings: {
      topics: 'Topics',
      cases: 'Cases',
      roles: 'Roles',
      lists: 'Lists',
      entries: 'Entries',
      story: 'Story',
      form: 'Form',
      next: 'Next',
      call: 'Call',
    },
    name: 'A name',
    labels: {
      email: 'Email',
      message: 'Message',
      text: 'Name',
      select: 'Subject',
      checkbox: 'A copy',
    },
    options: ['One', 'Two'],
    send: 'Send',
    link: 'A part',
  },
  de: {
    home: 'Erste Seite',
    body: 'Neutraler Text.',
    contact: 'Kontakt',
    every: 'Jeder Block',
    title: 'Ein Titel',
    words: 'Neutrale Wörter, die nichts sagen.',
    button: 'Eine Schaltfläche',
    case: 'Fall',
    note: 'Eine Notiz',
    parts: ['Erster Teil', 'Zweiter Teil'],
    headings: {
      topics: 'Themen',
      cases: 'Arbeiten',
      roles: 'Rollen',
      lists: 'Listen',
      entries: 'Einträge',
      story: 'Geschichte',
      form: 'Formular',
      next: 'Weiter',
      call: 'Aufruf',
    },
    name: 'Ein Name',
    labels: {
      email: 'E-Mail',
      message: 'Nachricht',
      text: 'Name',
      select: 'Betreff',
      checkbox: 'Eine Kopie',
    },
    options: ['Eins', 'Zwei'],
    send: 'Senden',
    link: 'Ein Teil',
  },
  zh: {
    home: '第一頁',
    body: '中性文字。',
    contact: '聯絡',
    every: '每個區塊',
    title: '一個標題',
    words: '不說任何事的中性文字。',
    button: '一個按鈕',
    case: '案例',
    note: '一則附註',
    parts: ['第一部分', '第二部分'],
    headings: {
      topics: '主題',
      cases: '作品',
      roles: '角色',
      lists: '清單',
      entries: '紀錄',
      story: '故事',
      form: '表單',
      next: '下一頁',
      call: '呼籲',
    },
    name: '一個名字',
    labels: {
      email: '電子郵件',
      message: '訊息',
      text: '姓名',
      select: '主旨',
      checkbox: '副本',
    },
    options: ['一', '二'],
    send: '送出',
    link: '一個部分',
  },
}
