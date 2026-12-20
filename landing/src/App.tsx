import { Check, Video, BookOpen, Trophy, ShieldCheck } from 'lucide-react';
import { Logo, CodiBotMascot } from './components/Logo';
import { HeroStudioPreview } from './components/HeroStudioPreview';
import { ParentSurveyForm } from './components/ParentSurveyForm';

const CURRICULUM_BLOCKS = [
  {
    lessons: 'Уроки 1–2',
    title: 'Как устроен сайт (Tilda + ИИ)',
    what: 'Разбирают структуру страницы (блоки, меню, кнопки), генерируют картинки и тексты через ИИ, собирают первый сайт-визитку о себе или своём хобби.',
    result: 'Быстрая победа и готовая ссылка, которую можно скинуть родителям уже после 2-го урока.',
    radius: 'r1',
    badgeBg: '#FF6A13',
  },
  {
    lessons: 'Уроки 3–5',
    title: 'База веба без зубрёжки (HTML, CSS, основы JS)',
    what: 'Заглядывают «под капот» сайтов через DevTools, разбирают теги, стили и простую логику событий (клик → действие) на готовых мини-шаблонах.',
    result: 'Ребёнок не боится кода и понимает, что именно меняет ИИ.',
    radius: 'r2',
    badgeBg: '#FF9A55',
  },
  {
    lessons: 'Уроки 6–7',
    title: 'Вайб-кодинг в Lovable',
    what: 'Учатся формулировать короткое ТЗ, писать понятные промпты, чинить баги и делать правки по шагам (собирают общий мини-проект: квиз или мини-игру).',
    result: 'Умение управлять ИИ-агентом, а не просто жать «сделай красиво».',
    radius: 'r3',
    badgeBg: '#FFD7B8',
  },
  {
    lessons: 'Уроки 8–10',
    title: 'Свой PET-проект + Demo Day',
    what: '8 урок: идея, набросок и первая версия. 9 урок: доработка функций, дизайн, публикация. 10 урок: финальный полиш и презентация родителям.',
    result: 'Готовый продукт в портфолио и опыт публичной защиты.',
    radius: 'r4',
    badgeBg: '#4F46E5',
    badgeDark: true,
  },
];

export default function App() {
  return (
    <div className="min-h-screen bg-[#FFF8F0] text-[#2B1A10] dot-bg">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#FFF8F0]/95 backdrop-blur-sm border-b-[3px] border-[#2B1A10]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <a href="#" className="focus:outline-none">
            <Logo size="md" />
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-[#2B1A10]">
            <a href="#program" className="hover:text-[#D94E05] transition-colors">Программа (10 уроков)</a>
            <a href="#how" className="hover:text-[#D94E05] transition-colors">Платформа и Коди-бот</a>
            <a href="#plans" className="hover:text-[#D94E05] transition-colors">Тарифы</a>
            <a href="#survey" className="hover:text-[#D94E05] transition-colors">Опрос</a>
          </nav>

          <a href="#survey" className="nb-btn text-xs sm:text-sm py-2 px-4">
            Бесплатный демо-урок
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="pt-10 pb-16 sm:pt-16 sm:pb-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 border-[3px] border-[#2B1A10] rounded-full bg-[#FFD7B8] px-4 py-1 text-xs sm:text-sm font-bold">
                Пилотный поток · 3–4 классы · 10 живых уроков
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08]">
                Свой сайт уже после 2-го урока — с ИИ и без зубрёжки
              </h1>

              <p className="text-base sm:text-lg text-[#2B1A10]/85 leading-relaxed max-w-xl">
                Онлайн-школа и собственная платформа, где дети учатся не «списывать у нейросети», а собирать реальные сайты, понимать код и управлять ИИ-агентами.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a href="#survey" className="nb-btn text-sm sm:text-base">
                  Пройти опрос и попасть на демо
                </a>
                <a href="#program" className="nb-btn nb-btn-alt text-sm sm:text-base">
                  Программа 10 уроков
                </a>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {['2 созвона в неделю', 'Мини-группа 6–8 детей', 'Demo Day с родителями'].map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1.5 border-[2.5px] border-[#2B1A10] rounded-full bg-[#FFFDF9] px-3.5 py-1 text-xs font-bold"
                  >
                    <Check className="w-3.5 h-3.5 text-[#D94E05]" />
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroStudioPreview />
            </div>
          </div>
        </section>

        {/* 10-Lesson Program */}
        <section id="program" className="py-16 sm:py-24 border-t-[3px] border-[#2B1A10] bg-[#FFEBD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold mb-3">
                Программа курса: 10 практических уроков
              </h2>
              <p className="text-base sm:text-lg text-[#2B1A10]/80">
                От первого сайта-визитки на Tilda до осознанного вайб-кодинга в Lovable и защиты собственного PET-проекта перед родителями.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CURRICULUM_BLOCKS.map((block) => (
                <div key={block.lessons} className={`nb-card ${block.radius} p-6 flex flex-col justify-between`}>
                  <div>
                    <span
                      style={{ backgroundColor: block.badgeBg }}
                      className={`inline-block border-[3px] border-[#2B1A10] rounded-full px-3.5 py-0.5 text-xs font-display font-extrabold mb-4 ${
                        block.badgeDark ? 'text-[#FFF8F0]' : 'text-[#1B0E05]'
                      }`}
                    >
                      {block.lessons}
                    </span>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold mb-3">
                      {block.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#2B1A10]/85 leading-relaxed mb-5">
                      {block.what}
                    </p>
                  </div>

                  <div className="border-t-[2px] border-dashed border-[#FFD7B8] pt-4">
                    <div className="text-xs font-display font-extrabold uppercase tracking-wide text-[#D94E05] mb-1">
                      Результат
                    </div>
                    <p className="text-sm font-bold text-[#2B1A10] leading-snug">
                      {block.result}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Platform + Codi-Bot Socratic Tutor */}
        <section id="how" className="py-16 sm:py-24 border-t-[3px] border-[#2B1A10] bg-[#FFF8F0]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold mb-3">
                Своя платформа и AI-репетитор Коди-бот
              </h2>
              <p className="text-base sm:text-lg text-[#2B1A10]/80">
                Живые уроки дают наставничество, а наша платформа с электронными конспектами, лигами и Коди-ботом держит интерес между созвонами.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 4 cards */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="nb-card r1 p-5">
                  <div className="w-11 h-11 rounded-2xl border-[3px] border-[#2B1A10] bg-[#FF6A13] grid place-items-center mb-4">
                    <Video className="w-5 h-5 text-[#1B0E05]" />
                  </div>
                  <h3 className="font-display text-base font-extrabold mb-1.5">2 созвона в неделю</h3>
                  <p className="text-sm text-[#2B1A10]/80 leading-relaxed">
                    Вход в Zoom или Google Meet одной кнопкой прямо с главной страницы, плюс записи всех уроков.
                  </p>
                </div>

                <div className="nb-card r2 p-5">
                  <div className="w-11 h-11 rounded-2xl border-[3px] border-[#2B1A10] bg-[#FFD7B8] grid place-items-center mb-4">
                    <BookOpen className="w-5 h-5 text-[#2B1A10]" />
                  </div>
                  <h3 className="font-display text-base font-extrabold mb-1.5">Конспекты без тетрадей</h3>
                  <p className="text-sm text-[#2B1A10]/80 leading-relaxed">
                    Короткие электронные карточки с примерами промптов и кода — всё запускается в браузере.
                  </p>
                </div>

                <div className="nb-card r3 p-5">
                  <div className="w-11 h-11 rounded-2xl border-[3px] border-[#2B1A10] bg-[#FF9A55] grid place-items-center mb-4">
                    <Trophy className="w-5 h-5 text-[#1B0E05]" />
                  </div>
                  <h3 className="font-display text-base font-extrabold mb-1.5">Лиги, XP и бейджи</h3>
                  <p className="text-sm text-[#2B1A10]/80 leading-relaxed">
                    Лига «Бронзовые роботы», ежедневный «Промпт дня» за +15 XP и витрина лучших проектов класса.
                  </p>
                </div>

                <div className="nb-card r4 p-5">
                  <div className="w-11 h-11 rounded-2xl border-[3px] border-[#2B1A10] bg-[#FFEBD8] grid place-items-center mb-4">
                    <ShieldCheck className="w-5 h-5 text-[#2B1A10]" />
                  </div>
                  <h3 className="font-display text-base font-extrabold mb-1.5">Отчёт для родителей</h3>
                  <p className="text-sm text-[#2B1A10]/80 leading-relaxed">
                    Посещаемость, сданные в срок домашки, готовые ссылки на проекты и фильтры безопасности 8+.
                  </p>
                </div>
              </div>

              {/* Right: Codi-Bot Socratic Tutor Demo */}
              <div className="lg:col-span-5 nb-card-lg r2 p-6 bg-[#FFEBD8] space-y-4">
                <div className="flex items-center gap-3.5">
                  <CodiBotMascot className="w-16 h-16 animate-bob" />
                  <div>
                    <span className="inline-block border-[2.5px] border-[#2B1A10] rounded-full bg-[#4F46E5] text-white px-3 py-0.5 text-xs font-bold mb-1">
                      AI-репетитор
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-extrabold">
                      Коди-бот учит думать сам
                    </h3>
                  </div>
                </div>

                <div className="space-y-2.5 text-sm">
                  <div className="rounded-[18px_18px_18px_4px] border-[2.5px] border-[#2B1A10] bg-[#FFFDF9] p-3.5 max-w-[88%]">
                    Привет! Над чем работаем сегодня?
                  </div>
                  <div className="ml-auto rounded-[18px_18px_4px_18px] border-[2.5px] border-[#2B1A10] bg-[#2B1A10] text-[#FFF8F0] p-3.5 max-w-[85%]">
                    Хочу сделать кнопку на сайте, напиши код за меня!
                  </div>
                  <div className="rounded-[18px_18px_18px_4px] border-[2.5px] border-[#2B1A10] bg-[#FFD7B8] p-3.5 max-w-[90%] font-medium">
                    Готовый код не отдам — давай вместе! Что должно случиться, когда на кнопку нажмут?
                  </div>
                </div>

                <div className="text-xs font-bold text-[#2B1A10]/70">
                  3 роли: Тренер по промптам · Код · Школьный помощник (с дневными лимитами).
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Plans */}
        <section id="plans" className="py-16 sm:py-24 border-t-[3px] border-[#2B1A10] bg-[#FFEBD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold mb-3">
                Два формата участия в пилоте
              </h2>
              <p className="text-base sm:text-lg text-[#2B1A10]/80">
                Первый демо-урок — бесплатно. Финальную цену пилотного потока утвердим после опроса родителей ниже.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="nb-card-lg r1 p-7 flex flex-col justify-between">
                <div>
                  <span className="inline-block border-[2.5px] border-[#2B1A10] rounded-full bg-[#FFEBD8] px-3 py-0.5 text-xs font-bold mb-3">
                    Базовый тариф
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold mb-5">
                    Живые уроки + платформа
                  </h3>
                  <ul className="space-y-3 text-sm sm:text-base font-medium mb-8">
                    {[
                      '10 живых созвонов в мини-группе (6–8 детей)',
                      'Готовые электронные конспекты и записи уроков',
                      'Домашние задания с проверкой преподавателя',
                      'AI-песочница, редактор кода и работа в Tilda / Lovable',
                      'Лиги, XP, портфолио и отчёты для родителей',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="w-5 h-5 text-[#D94E05] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <a href="#survey" className="nb-btn nb-btn-alt w-full text-sm sm:text-base">
                  Записаться на бесплатный демо
                </a>
              </div>

              <div className="nb-card-lg r2 p-7 bg-[#FF6A13] text-[#1B0E05] flex flex-col justify-between">
                <div>
                  <span className="inline-block border-[2.5px] border-[#2B1A10] rounded-full bg-[#2B1A10] text-[#FFF8F0] px-3 py-0.5 text-xs font-bold mb-3">
                    Расширенный · с Коди-ботом
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold mb-5">
                    Всё из базового + AI-репетитор
                  </h3>
                  <ul className="space-y-3 text-sm sm:text-base font-bold mb-8">
                    {[
                      'Все возможности Базового тарифа',
                      'Персональный AI-репетитор Коди-бот (сократический режим)',
                      '3 роли: промпты, помощь с кодом и школьные предметы',
                      'Фильтры безопасности 8+ и дневные лимиты запросов',
                      'Расширенный отчёт прогресса для родителей',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="w-5 h-5 text-[#1B0E05] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <a href="#survey" className="nb-btn nb-btn-alt w-full text-sm sm:text-base">
                  Попробовать на бесплатном демо
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Parent Survey */}
        <section id="survey" className="py-16 sm:py-24 border-t-[3px] border-[#2B1A10] bg-[#FFF8F0]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10">
              <span className="inline-block border-[3px] border-[#2B1A10] rounded-full bg-[#FFD7B8] px-4 py-1 text-xs font-bold mb-3">
                Займёт 2 минуты · 9 коротких вопросов
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold mb-3">
                Пройдите опрос и запишите ребёнка на бесплатный демо-урок
              </h2>
              <p className="text-base text-[#2B1A10]/80">
                Ваши ответы помогут нам отточить первый поток, а в конце можно оставить Telegram или WhatsApp для приглашения на открытый урок.
              </p>
            </div>

            <ParentSurveyForm />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t-[3px] border-[#2B1A10] bg-[#2B1A10] text-[#FFF8F0] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Logo size="sm" dark />
          <p className="text-xs sm:text-sm text-[#FFD7B8]/80">
            © {new Date().getFullYear()} Codium School · Онлайн-школа ИИ, кода и PET-проектов для детей
          </p>
        </div>
      </footer>
    </div>
  );
}
