import type { Metadata } from "next";
import { LegalDocumentLayout } from "@/components/LegalDocumentLayout";

export const metadata: Metadata = {
  title: "Политика конфиденциальности — Codium School",
  description:
    "Порядок сбора, хранения, обработки и защиты персональных данных пользователей платформы Codium School.",
};

const TOC = [
  { id: "sec-1", label: "1. Общие положения и оператор данных" },
  { id: "sec-2", label: "2. Какие данные мы собираем и обрабатываем" },
  { id: "sec-3", label: "3. Запись уроков и публикация работ ребёнка" },
  { id: "sec-4", label: "4. Технические меры защиты данных" },
  { id: "sec-5", label: "5. Трансграничная передача и подрядчики" },
  { id: "sec-6", label: "6. Сроки хранения, права родителей и контакты" },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      activeDoc="privacy"
      badge="Официальный документ · /privacy"
      title="Политика конфиденциальности Codium School"
      subtitle="Составлена с учётом работы с несовершеннолетними (ученики 4–6 классов) и фактической архитектуры защиты данных на платформе Codium School."
      toc={TOC}
    >
      <section
        id="sec-1"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">
          1. Общие положения и оператор данных
        </h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            <b>1.1.</b> Настоящая Политика конфиденциальности определяет порядок
            сбора, хранения, обработки и защиты персональных данных пользователей
            образовательной онлайн-платформы <b>Codium School</b> (далее —
            «Платформа»).
          </p>
          <p>
            <b>1.2.</b> Операторами персональных данных выступают основатели
            проекта Codium School: <b>Ivakin Daniil (Даниил Ивакин)</b> и{" "}
            <b>Dutpayev Adilzhan (Адиль)</b> (далее — «Оператор»).
          </p>
          <p>
            <b>1.3.</b> Поскольку основная аудитория Платформы —
            несовершеннолетние (ученики 4–6 классов),{" "}
            <b>
              регистрация и использование Платформы ребёнком допускаются только с
              согласия родителя или законного представителя
            </b>
            .
          </p>
          <p>
            <b>1.4.</b> Оставляя заявку на лендинге или активируя аккаунт
            ребёнка (<code className="font-mono text-xs">@codium.school</code> /
            код <code className="font-mono text-xs">CODIUM-XXXX</code>),
            родитель (законный представитель) подтверждает своё согласие с
            настоящей Политикой.
          </p>
        </div>
      </section>

      <section
        id="sec-2"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">
          2. Какие данные мы собираем и обрабатываем
        </h2>
        <ul className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <li className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
            <b>Заявки (TrialLead):</b> имя и фамилия родителя, контакт для
            связи (телефон или Telegram), имя и фамилия ученика, класс обучения,
            подтверждение согласия ученика и родителя.
          </li>
          <li className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
            <b>Учётные записи (User):</b> имя, корпоративный адрес электронной
            почты (<code className="font-mono text-xs">name@codium.school</code>
            ), роль (<code className="font-mono text-xs">student</code> /{" "}
            <code className="font-mono text-xs">teacher</code> /{" "}
            <code className="font-mono text-xs">parent</code>), пароль в
            зашифрованном виде (<code className="font-mono text-xs">bcryptjs</code>
            ), зашифрованный выданный пароль для учеников и родителей (AES-256-GCM
            доступен только преподавателю), код привязки родителя (
            <code className="font-mono text-xs">CODIUM-XXXX</code>), учебная
            группа и технические поля безопасности (счётчик неудачных попыток
            входа, временная блокировка, версия токена).
          </li>
          <li className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
            <b>Обучение и творчество:</b> ответы на домашние задания и код
            (HTML/CSS/JS), проекты в портфолио и «Витрине класса», сохранённые
            промпты, отметки посещаемости, очки опыта (XP), монеты (Codium
            Coins), бейджи и данные для генерации именных сертификатов (
            <code className="font-mono text-xs">Certificate</code>).
          </li>
          <li className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
            <b>Внутренний мессенджер:</b> переписка в групповом чате учебной
            группы, личные сообщения с преподавателем и диалоги с AI-помощником
            Коди-ботом. Чаты полностью закрыты от посторонних лиц.
          </li>
          <li className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
            <b>Видеозвонки и созвоны:</b> во встроенной видеокомнате (
            <code className="font-mono text-xs">/app/calls</code>) браузер
            запрашивает доступ к <b>камере и микрофону</b> (или используется
            локальный Canvas-эмулятор) для передачи видео и аудио участникам
            урока; для внешних созвонов хранится ссылка на комнату и, при
            наличии, ссылка на запись занятия.
          </li>
          <li className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
            <b>AI-модули (Gemini 2.5 Flash):</b> текстовые запросы из
            AI-песочницы и чата с Коди-ботом передаются через серверные роуты с{" "}
            <b>фильтром безопасности 8+</b> (блокировка телефонов, email,
            домашних адресов и нежелательных тем), не используются для
            публичного обучения сторонних моделей и ограничены дневными
            лимитами.
          </li>
          <li className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
            <b>Файлы Cookie и Push-уведомления:</b> для авторизации используется
            только технический <code className="font-mono text-xs">httpOnly</code>{" "}
            cookie <code className="font-mono text-xs">codium_session</code>{" "}
            (JWT) и технический маркер подтверждения cookie. Рекламные трекеры и
            сторонние рекламные cookies не применяются. При согласии на
            уведомления сохраняются ключи Web Push (
            <code className="font-mono text-xs">PushSubscription</code>).
          </li>
        </ul>
      </section>

      <section
        id="sec-3"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">
          3. Запись уроков и публикация работ ребёнка
        </h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            <b>3.1.</b> Записи живых созвонов делаются исключительно в учебных
            целях и доступны только ученикам данной группы и преподавателю для
            повторения материала.
          </p>
          <p>
            <b>3.2.</b> Оператор <b>не публикует</b> фото, видеозаписи уроков
            или личные данные детей в открытых соцсетях (Threads, Instagram и
            др.) без отдельного явного согласия родителей.
          </p>
          <p>
            <b>3.3.</b> Проекты учеников в «Витрине класса» отображаются только
            внутри закрытой платформы без указания контактов или других личных
            данных ребёнка. Публичная проверка сертификата по QR-коду показывает
            только данные сертификата и названия проектов без личных контактов.
          </p>
        </div>
      </section>

      <section
        id="sec-4"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">4. Технические меры защиты данных</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-zinc-600 dark:text-zinc-300">
          <li>Передача данных по защищённому протоколу HTTPS/TLS.</li>
          <li>
            Хеширование паролей (bcryptjs) и хранение сессий в защищённых{" "}
            <code className="font-mono text-xs">httpOnly</code> cookies.
          </li>
          <li>
            Автоматическая защита от перебора паролей (счётчик неудачных попыток
            и временная блокировка аккаунта).
          </li>
          <li>
            Изолированный запуск кода учеников в браузере (
            <code className="font-mono text-xs">iframe sandbox</code>).
          </li>
          <li>
            Разграничение прав доступа по ролям (student, teacher, parent) и
            фильтр безопасности 8+ для ИИ.
          </li>
        </ul>
      </section>

      <section
        id="sec-5"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">
          5. Трансграничная передача и подрядчики (субпроцессоры)
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          Для работы Платформы используются надёжные технологические сервисы:
          облачный хостинг (<b>Vercel</b>), база данных (<b>PostgreSQL</b>),
          AI-провайдер (<b>Google Gemini API</b> — передаются только обезличенные
          текстовые запросы без ФИО и контактов), транспорт реального времени (
          <b>Pusher</b>) и сервисы видеосвязи (<b>LiveKit / Zoom / Google Meet</b>
          ). Мы не продаём и не передаём данные рекламным сетям или иным
          третьим лицам.
        </p>
      </section>

      <section
        id="sec-6"
        className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-bold">
          6. Сроки хранения, права родителей и контакты
        </h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            <b>6.1.</b> Данные заявок, по которым не произошло зачисление,
            хранятся до 6 месяцев. Данные активных учеников — на период
            обучения и до 1 года после его завершения (либо до отзыва согласия
            родителем).
          </p>
          <p>
            <b>6.2.</b> Родитель вправе в любой момент запросить просмотр,
            исправление или полное удаление аккаунта и всех данных ребёнка.
          </p>
          <p>
            <b>6.3.</b> Обращения по вопросам персональных данных направляются
            Оператору (Даниилу Ивакину или Адильжану Дутпаеву) через контакты на
            платформе или в мессенджере.{" "}
            <b>Срок рассмотрения обращения — до 10 рабочих дней.</b> Удаление
            или обезличивание данных выполняется в течение 14 рабочих дней.
          </p>
        </div>
      </section>
    </LegalDocumentLayout>
  );
}
