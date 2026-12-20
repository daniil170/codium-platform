import { CodiBotMascot } from './Logo';

const MILESTONES = [
  {
    step: 'Урок 2',
    title: 'Первый сайт-визитка',
    desc: 'Ребёнок сам собирает страницу о себе или хобби и скидывает вам готовую ссылку.',
    bg: '#FFF8F0',
    pillBg: '#FF6A13',
  },
  {
    step: 'Урок 7',
    title: 'Своя мини-игра или квиз',
    desc: 'Учится ставить понятные задачи ИИ-агенту и исправлять ошибки, а не «списывать».',
    bg: '#FFF8F0',
    pillBg: '#FFD7B8',
  },
  {
    step: 'Урок 10',
    title: 'Свой PET-проект + Demo Day',
    desc: 'Готовый цифровой продукт в портфолио и первая публичная презентация для родителей.',
    bg: '#FFF8F0',
    pillBg: '#4F46E5',
    darkPill: true,
  },
];

export function HeroStudioPreview() {
  return (
    <div className="nb-card-lg r1 overflow-hidden bg-[#FFFDF9]">
      {/* Orange Top Hero Banner (matching design board Hero card) */}
      <div className="relative bg-[#FF6A13] text-[#1B0E05] p-6 border-b-[3px] border-[#2B1A10] flex items-center justify-between gap-4">
        <div className="space-y-2 max-w-[280px]">
          <span className="inline-block border-[2.5px] border-[#2B1A10] rounded-full bg-[#2B1A10] text-[#FFF8F0] px-3 py-0.5 text-xs font-bold">
            Понятный результат
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold leading-tight">
            Что ребёнок сделает за 10 уроков
          </h2>
        </div>

        <CodiBotMascot className="w-24 h-24 sm:w-28 sm:h-28 animate-bob shrink-0" />
      </div>

      {/* 3 Clear Parent-Friendly Outcomes */}
      <div className="p-5 space-y-3">
        {MILESTONES.map((item) => (
          <div
            key={item.step}
            style={{ backgroundColor: item.bg }}
            className="border-[3px] border-[#2B1A10] rounded-2xl p-3.5 flex items-start gap-3.5"
          >
            <span
              style={{ backgroundColor: item.pillBg }}
              className={`shrink-0 border-[2.5px] border-[#2B1A10] rounded-xl px-2.5 py-1 font-display text-[11px] font-extrabold ${
                item.darkPill ? 'text-[#FFF8F0]' : 'text-[#1B0E05]'
              }`}
            >
              {item.step}
            </span>
            <div>
              <div className="font-display text-sm font-extrabold text-[#2B1A10] mb-0.5">
                {item.title}
              </div>
              <p className="text-xs sm:text-sm text-[#2B1A10]/80 leading-snug">
                {item.desc}
              </p>
            </div>
          </div>
        ))}

        {/* Parent Reassurance Strip */}
        <div className="rounded-2xl border-[2.5px] border-dashed border-[#2B1A10]/35 bg-[#FFEBD8] px-4 py-2.5 text-xs font-bold text-[#2B1A10] text-center">
          Безопасная среда 8+ · Коди-бот не даёт списывать · Отчёт для родителей
        </div>
      </div>
    </div>
  );
}
