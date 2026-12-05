interface EventReview {
  name: string;
  event: string;
  source: string;
  quote: string;
  portrait?: string;
}

const aprilSource = 'https://t.me/vsadupeople/466';

export const elenaReview = {
  name: 'Елена Попова', event: 'vesennij-volonterskij-den', source: aprilSource,
  quote: 'Даша вот собрала 20 человек, вообще непонятно какого опыта, и доверила нам это всё',
  portrait: 'april-guest-elena.webp',
};

export const eventReviews: EventReview[] = [
  elenaReview,
  {
    name: 'Виктория Белявцева', event: 'majskij-den-komposta', source: 'https://t.me/vsadupeople/478',
    quote: 'У меня сложилось ощущение, что всех нас объединил зов природы — сохранить и приумножить богатство земли',
  },
  {
    name: 'Ольга Тимошенко', event: 'vesennij-volonterskij-den', source: aprilSource,
    quote: 'У меня сегодня было открытие, что, оказывается, сорняки залечивают раны',
  },
];
