import type { Metadata } from "next";
import { LegalDocumentLayout } from "@/components/LegalDocumentLayout";

export const metadata: Metadata = {
  title: "Условия пользования — Codium School",
  description:
    "Правила использования образовательной платформы Codium School учениками 4–6 классов, родителями и преподавателями.",
};

const TOC = [
  { id: "sec-1", label: "1. Общие положения" },
  { id: "sec-2", label: "2. Регистрация, зачисление и роли" },
  { id: "sec-3", label: "3. Условия пилотного запуска" },
  { id: "sec-4", label: "4. Правила в мессенджере и на созвонах" },
  { id: "sec-5", label: "5. AI-песочница и Коди-бот" },
  { id: "sec-6", label: "6. Модерация, жалобы и блокировка" },
  { id: "sec-7", label: "7. Интеллектуальная собственность" },
  { id: "sec-8", label: "8. Ответственность и изменение условий" },
];

export default function TermsOfUsePage() {
  return (
    <LegalDocumentLayout
      activeDoc="terms"
      badge="Официальный документ · /terms"
      title="Условия пользования платформой Codium School"
      subtitle="Регулируют правила использования платформы учениками (4–6 классы), родителями (законными представителями) и преподавателями."
      toc={TOC}
    >
      <section
        id="sec-1"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">1. Общие положения</h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            <b>1.1.</b> Настоящие Условия регулируют использование
            образовательной онлайн-платформы <b>Codium School</b> (лендинг,
            личные кабинеты, AI-песочница, редактор кода, мессенджер,
            видеокомнаты и система сертификатов).
          </p>
          <p>
            <b>1.2.</b> Использование Платформы означает согласие ученика и его
            законного представителя с настоящими Условиями и Политикой
            конфиденциальности.
          </p>
        </div>
      </section>

      <section
        id="sec-2"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">2. Регистрация, зачисление и роли</h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            <b>2.1. Ученики (4–6 классы):</b> свободная регистрация на
            платформе закрыта. Учётные записи формата{" "}
            <code className="font-mono text-xs">name@codium.school</code> и
            пароли создаются и выдаются преподавателем после заявки, отбора и
            согласования с родителем. Передача доступов третьим лицам запрещена.
          </p>
          <p>
            <b>2.2. Родители (законные представители):</b> получают отдельный
            аккаунт <code className="font-mono text-xs">@codium.school</code>,
            несут ответственность за действия ребёнка на Платформе, контролируют
            участие в созвонах и отслеживают прогресс в кабинете родителя (
            <code className="font-mono text-xs">/app/parent</code>).
          </p>
          <p>
            <b>2.3. Преподаватели:</b> ведут занятия, проверяют домашние
            задания, модерируют учебные чаты, «Витрину класса» и выдают
            сертификаты об окончании курса.
          </p>
        </div>
      </section>

      <section
        id="sec-3"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">3. Условия пилотного запуска</h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            <b>3.1.</b> Пробный (пилотный) курс Codium School является{" "}
            <b>полностью бесплатным (0 ₸)</b> для участников, прошедших отбор
            по базовой математике с согласия ученика и родителей. По итогам
            курса участники оставляют честный фидбек.
          </p>
          <p>
            <b>3.2.</b> Тарифы и условия оплаты основной версии Платформы (в
            тенге ₸) будут утверждены и опубликованы отдельно после завершения
            пилота.
          </p>
        </div>
      </section>

      <section
        id="sec-4"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">
          4. Правила поведения в мессенджере и на видеозвонках
        </h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            <b>4.1.</b> Внутренний мессенджер (
            <code className="font-mono text-xs">/app/messages</code>) и
            видеокомната (<code className="font-mono text-xs">/app/calls</code>)
            предназначены исключительно для учёбы и общения внутри группы.
          </p>
          <p>
            <b>4.2. Строго запрещается:</b>
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              Оскорбления, буллинг, токсичные комментарии, спам и нецензурная
              лексика.
            </li>
            <li>
              Публикация личных данных (своих или чужих: телефоны, адреса,
              пароли, сторонние ссылки).
            </li>
            <li>
              Срыв живых созвонов и несанкционированная запись или
              распространение видео/аудио с участием других детей.
            </li>
          </ul>
        </div>
      </section>

      <section
        id="sec-5"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">
          5. Правила использования AI-песочницы и Коди-бота
        </h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            <b>5.1.</b> AI-модули работают с фильтром <b>8+</b> и сократительным
            методом обучения (помогают разобраться, а не выдают готовые ответы
            для списывания).
          </p>
          <p>
            <b>5.2.</b> Запрещены попытки обхода фильтров безопасности и
            генерация вредоносного кода. Дневное количество запросов ограничено
            лимитом (<code className="font-mono text-xs">aiDailyLimit</code>).
          </p>
          <p>
            <b>5.3. Отказ от ответственности за ИИ:</b> AI-песочница и Коди-бот
            являются учебными инструментами; нейросеть может допускать ошибки
            (галлюцинации). Администрация не несёт ответственности за точность
            ответов ИИ вне учебной программы.
          </p>
        </div>
      </section>

      <section
        id="sec-6"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">6. Модерация, жалобы и блокировка</h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            <b>6.1.</b> Преподаватель и администрация вправе удалять сообщения,
            нарушающие правила, и временно ограничивать доступ к чату или
            созвону с обязательным уведомлением родителя.
          </p>
          <p>
            <b>6.2.</b> При грубых или систематических нарушениях (буллинг,
            попытки взлома, обход фильтров) аккаунт может быть заблокирован.
          </p>
          <p>
            <b>6.3.</b> Родитель может направить жалобу по вопросам модерации
            или работы Платформы основателям (<b>Даниилу Ивакину</b> или{" "}
            <b>Адильжану Дутпаеву</b>); срок ответа —{" "}
            <b>до 10 рабочих дней</b>.
          </p>
        </div>
      </section>

      <section
        id="sec-7"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">7. Интеллектуальная собственность</h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            <b>7.1.</b> Учебные материалы, конспекты, дизайн, логотип, 3D-маскот{" "}
            <b>Коди-Бот</b> и код Платформы принадлежат <b>Codium School</b>.
          </p>
          <p>
            <b>7.2.</b> Права на проекты, созданные учеником (комиксы, сайты,
            мини-игры), принадлежат ученику и его законным представителям.
            Публикуя проект в «Витрине класса», ученик и родитель разрешают его
            показ участникам учебной группы.
          </p>
        </div>
      </section>

      <section
        id="sec-8"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">
          8. Ответственность и изменение условий
        </h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            <b>8.1.</b> Платформа предоставляется «как есть»; администрация не
            несёт ответственности за сбои интернет-провайдера пользователя,
            работу сторонних сервисов (LiveKit, Zoom, Google Meet, Google Gemini
            API) или форс-мажорные обстоятельства.
          </p>
          <p>
            <b>8.2.</b> Актуальная версия Условий публикуется на Платформе; при
            существенных изменениях пользователи уведомляются через ленту
            новостей.
          </p>
        </div>
      </section>
    </LegalDocumentLayout>
  );
}
