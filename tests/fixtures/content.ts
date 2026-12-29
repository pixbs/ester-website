// The neutral words of the fixture in each language, which the browser tests look for. Nothing about the owner.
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
    | 'topics'
    | 'areas'
    | 'cases'
    | 'roles'
    | 'lists'
    | 'entries'
    | 'description'
    | 'passage'
    | 'story'
    | 'pictures'
    | 'smallPictures'
    | 'rail'
    | 'form'
    | 'next'
    | 'call',
    string
  >
  name: string
  job: string
  labels: { email: string; message: string; text: string; select: string; checkbox: string }
  options: [string, string]
  send: string
  link: string
  // What search results and shared links show of the first page, and of the others.
  search: { title: string; home: string; titled: string; every: string; heading: string }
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
      areas: 'Areas',
      cases: 'Cases',
      roles: 'Roles',
      lists: 'Lists',
      entries: 'Entries',
      description: 'Description',
      passage: 'Passage',
      story: 'Story',
      pictures: 'Pictures',
      smallPictures: 'Small pictures',
      rail: 'Rail',
      form: 'Form',
      next: 'Next',
      call: 'Call',
    },
    name: 'A name',
    job: 'A job',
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
    search: {
      title: 'A title for search results',
      home: 'A neutral sentence for search results.',
      titled: 'A page with a title.',
      every: 'A page with every block.',
      heading: 'A page with a title, in search results',
    },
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
      areas: 'Bereiche',
      cases: 'Arbeiten',
      roles: 'Rollen',
      lists: 'Listen',
      entries: 'Einträge',
      description: 'Beschreibung',
      passage: 'Abschnitt',
      story: 'Geschichte',
      pictures: 'Bilder',
      smallPictures: 'Kleine Bilder',
      rail: 'Schiene',
      form: 'Formular',
      next: 'Weiter',
      call: 'Aufruf',
    },
    name: 'Ein Name',
    job: 'Ein Beruf',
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
    search: {
      title: 'Ein Titel für Suchergebnisse',
      home: 'Ein neutraler Satz für Suchergebnisse.',
      titled: 'Eine Seite mit einem Titel.',
      every: 'Eine Seite mit jedem Block.',
      heading: 'Eine Seite mit einem Titel, in Suchergebnissen',
    },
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
      areas: '領域',
      cases: '作品',
      roles: '角色',
      lists: '清單',
      entries: '紀錄',
      description: '說明',
      passage: '段落',
      story: '故事',
      pictures: '圖片',
      smallPictures: '小圖片',
      rail: '軌道',
      form: '表單',
      next: '下一頁',
      call: '呼籲',
    },
    name: '一個名字',
    job: '一份工作',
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
    search: {
      title: '搜尋結果的標題',
      home: '搜尋結果的中性句子。',
      titled: '一個有標題的頁面。',
      every: '一個包含所有區塊的頁面。',
      heading: '一個有標題的頁面，在搜尋結果中',
    },
  },
}
