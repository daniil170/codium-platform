import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { CodiBotMascot } from './Logo';
import { supabase } from '../lib/supabase';

interface SurveyData {
  grade: string;
  aiUsage: string;
  interestScore: number | null;
  priorities: string[];
  formatFit: string;
  tutorInterest: string;
  budget: string;
  concerns: string;
  contact: string;
}

const INITIAL_DATA: SurveyData = {
  grade: '',
  aiUsage: '',
  interestScore: null,
  priorities: [],
  formatFit: '',
  tutorInterest: '',
  budget: '',
  concerns: '',
  contact: '',
};

const GRADES = ['1–2 класс', '3 класс', '4 класс', '5–6 класс', '7+ класс'];
const AI_USAGE = [
  'Да, регулярно (для учёбы или игр)',
  'Пробовал пару раз',
  'Нет, ещё не пробовал',
  'Ограничиваю доступ — переживаю за безопасность и списывание',
];
const PRIORITIES = [
  'Цифровая безопасность и правильные привычки работы с ИИ',
  'Практический результат (сайт-визитка, квиз и свой PET-проект)',
  'Понимание кода без зубрёжки (HTML, CSS, основы JS)',
  'Умение управлять ИИ-агентом (вайб-кодинг), а не просто копировать',
  'Живое общение с преподавателем и ровесниками',
];
const FORMAT_FIT = [
  'Отличный формат — 2 созвона в неделю + платформа',
  'Лучше 1 живой созвон в неделю',
  'Предпочитаем только самостоятельные уроки в записи',
  'Нам не подходит онлайн-формат',
];
const TUTOR_INTEREST = [
  'Да, AI-репетитор без готовых ответов — это супер',
  'Возможно, надо попробовать на демо-уроке',
  'Нет, достаточно живого преподавателя',
];
const BUDGETS = [
  'До 15 000 ₸ / ~3 000 ₽',
  '15 000 – 25 000 ₸ / ~3 000 – 5 000 ₽',
  '25 000 – 40 000 ₸ / ~5 000 – 8 000 ₽',
  'Более 40 000 ₸ / >8 000 ₽',
  'Пока не готовы платить',
];

const TOTAL_STEPS = 9;

export function ParentSurveyForm() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<SurveyData>(INITIAL_DATA);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const progress = Math.round((step / TOTAL_STEPS) * 100);

  const canContinue = () => {
    switch (step) {
      case 1: return Boolean(data.grade);
      case 2: return Boolean(data.aiUsage);
      case 3: return data.interestScore !== null;
      case 4: return data.priorities.length > 0;
      case 5: return Boolean(data.formatFit);
      case 6: return Boolean(data.tutorInterest);
      case 7: return Boolean(data.budget);
      default: return true;
    }
  };

  const selectSingleAndAdvance = (field: keyof SurveyData, value: string | number) => {
    setData((prev) => ({ ...prev, [field]: value }));
    if (step < TOTAL_STEPS) {
      setTimeout(() => setStep((s) => Math.min(TOTAL_STEPS, s + 1)), 130);
    }
  };

  const togglePriority = (item: string) => {
    setData((prev) => {
      const exists = prev.priorities.includes(item);
      return {
        ...prev,
        priorities: exists
          ? prev.priorities.filter((p) => p !== item)
          : [...prev.priorities, item],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      if (supabase) {
        const { error } = await supabase.from('survey_responses').insert({
          grade: data.grade,
          ai_usage: data.aiUsage,
          interest_score: data.interestScore ?? 5,
          priorities: data.priorities,
          format_fit: data.formatFit,
          tutor_interest: data.tutorInterest,
          budget: data.budget,
          concerns: data.concerns.trim() || null,
          contact: data.contact.trim() || null,
        });
        if (error) throw error;
      }
      setSubmitted(true);
    } catch {
      setErrorMsg('Не удалось отправить анкету. Проверьте интернет и попробуйте ещё раз.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="nb-card-lg r1 p-8 sm:p-10 text-center">
        <div className="mx-auto w-20 h-20 flex items-center justify-center mb-4">
          <CodiBotMascot className="w-20 h-20 animate-bob" />
        </div>
        <div className="inline-flex items-center gap-1.5 border-[3px] border-[#2B1A10] rounded-full bg-[#FFD7B8] px-3.5 py-1 text-xs font-bold mb-3">
          <CheckCircle2 className="w-4 h-4" />
          Заявка отправлена
        </div>
        <h3 className="font-display text-2xl font-extrabold mb-3">
          Спасибо! Вы в списке на демо-урок
        </h3>
        <p className="text-[#2B1A10]/80 max-w-md mx-auto leading-relaxed mb-6">
          {data.contact
            ? `Мы получили ваш контакт (${data.contact}) и скоро напишем с датой первого бесплатного созвона.`
            : 'Спасибо за ответы — они помогут нам сделать программу максимально полезной для детей и родителей.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setData(INITIAL_DATA);
            setStep(1);
            setSubmitted(false);
          }}
          className="nb-btn nb-btn-alt text-sm"
        >
          Заполнить ещё раз
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="nb-card-lg r4 p-6 sm:p-9">
      {/* Progress Bar */}
      <div className="flex items-center justify-between text-xs sm:text-sm font-bold mb-2">
        <span>Вопрос {step} из {TOTAL_STEPS}</span>
        <span className="border-[2.5px] border-[#2B1A10] rounded-full bg-[#FF6A13] text-[#1B0E05] px-2.5 py-0.5 text-xs">
          {progress}%
        </span>
      </div>
      <div className="h-4 border-[3px] border-[#2B1A10] rounded-[10px] bg-[#FFF8F0] overflow-hidden mb-7">
        <div
          className="h-full bg-[#FF6A13] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Step Content */}
      <div className="min-h-[260px]">
        {step === 1 && (
          <div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold mb-2">
              В каком классе сейчас учится ваш ребёнок?
            </h3>
            <p className="text-sm text-[#2B1A10]/75 mb-5">
              Первый пилотный поток запускаем для 3–4 классов (9–11 лет), но собираем заявки и на следующие группы.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => selectSingleAndAdvance('grade', g)}
                  className={`text-left border-[3px] border-[#2B1A10] rounded-2xl px-4 py-3.5 text-sm font-bold transition-all cursor-pointer ${
                    data.grade === g
                      ? 'bg-[#FF6A13] text-[#1B0E05] shadow-[0_3px_0_#2B1A10]'
                      : 'bg-[#FFF8F0] text-[#2B1A10] hover:bg-[#FFEBD8]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold mb-2">
              Пользуется ли ребёнок уже нейросетями?
            </h3>
            <p className="text-sm text-[#2B1A10]/75 mb-5">
              Это поможет подобрать комфортный темп на первом занятии.
            </p>
            <div className="space-y-2.5">
              {AI_USAGE.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => selectSingleAndAdvance('aiUsage', opt)}
                  className={`w-full text-left border-[3px] border-[#2B1A10] rounded-2xl px-4 py-3.5 text-sm font-bold transition-all cursor-pointer ${
                    data.aiUsage === opt
                      ? 'bg-[#FF6A13] text-[#1B0E05] shadow-[0_3px_0_#2B1A10]'
                      : 'bg-[#FFF8F0] text-[#2B1A10] hover:bg-[#FFEBD8]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold mb-2">
              Насколько вам интересна программа: от сайта на Tilda до своего PET-проекта с ИИ?
            </h3>
            <p className="text-sm text-[#2B1A10]/75 mb-6">
              Оцените от 1 (совсем не интересно) до 5 (очень интересно).
            </p>
            <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => selectSingleAndAdvance('interestScore', num)}
                  className={`border-[3px] border-[#2B1A10] rounded-2xl py-5 font-display text-xl font-extrabold transition-all cursor-pointer ${
                    data.interestScore === num
                      ? 'bg-[#FF6A13] text-[#1B0E05] shadow-[0_4px_0_#2B1A10]'
                      : 'bg-[#FFF8F0] text-[#2B1A10] hover:bg-[#FFD7B8]'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-xs font-bold text-[#2B1A10]/70 mt-2.5 px-1">
              <span>Не интересно</span>
              <span>Очень интересно</span>
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold mb-2">
              Что для вас важнее всего в таком обучении?
            </h3>
            <p className="text-sm text-[#2B1A10]/75 mb-5">
              Выберите один или несколько вариантов.
            </p>
            <div className="space-y-2.5">
              {PRIORITIES.map((opt) => {
                const selected = data.priorities.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => togglePriority(opt)}
                    className={`w-full flex items-center justify-between gap-3 text-left border-[3px] border-[#2B1A10] rounded-2xl px-4 py-3.5 text-sm font-bold transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#FFD7B8] text-[#2B1A10] shadow-[0_3px_0_#2B1A10]'
                        : 'bg-[#FFF8F0] text-[#2B1A10] hover:bg-[#FFEBD8]'
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`w-6 h-6 rounded-lg border-[2.5px] border-[#2B1A10] shrink-0 grid place-items-center text-xs font-extrabold ${
                        selected ? 'bg-[#FF6A13] text-[#1B0E05]' : 'bg-[#FFFDF9]'
                      }`}
                    >
                      {selected ? '✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 5 && (
          <div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold mb-2">
              Как вам формат: 10 живых уроков (2 раза в неделю) + платформа с конспектами и лигами?
            </h3>
            <p className="text-sm text-[#2B1A10]/75 mb-5">
              Мини-группа 6–8 детей в Zoom или Google Meet.
            </p>
            <div className="space-y-2.5">
              {FORMAT_FIT.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => selectSingleAndAdvance('formatFit', opt)}
                  className={`w-full text-left border-[3px] border-[#2B1A10] rounded-2xl px-4 py-3.5 text-sm font-bold transition-all cursor-pointer ${
                    data.formatFit === opt
                      ? 'bg-[#FF6A13] text-[#1B0E05] shadow-[0_3px_0_#2B1A10]'
                      : 'bg-[#FFF8F0] text-[#2B1A10] hover:bg-[#FFEBD8]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 6 && (
          <div>
            <div className="inline-flex items-center gap-1.5 border-[2.5px] border-[#2B1A10] rounded-full bg-[#4F46E5] text-white px-3 py-0.5 text-xs font-bold mb-3">
              AI-репетитор Коди-бот
            </div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold mb-2">
              Интересна ли опция AI-репетитора, который не даёт списывать, а наводит на решение?
            </h3>
            <p className="text-sm text-[#2B1A10]/75 mb-5">
              Помогает разбираться с домашками и ошибками в коде между созвонами.
            </p>
            <div className="space-y-2.5">
              {TUTOR_INTEREST.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => selectSingleAndAdvance('tutorInterest', opt)}
                  className={`w-full text-left border-[3px] border-[#2B1A10] rounded-2xl px-4 py-3.5 text-sm font-bold transition-all cursor-pointer ${
                    data.tutorInterest === opt
                      ? 'bg-[#FF6A13] text-[#1B0E05] shadow-[0_3px_0_#2B1A10]'
                      : 'bg-[#FFF8F0] text-[#2B1A10] hover:bg-[#FFEBD8]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 7 && (
          <div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold mb-2">
              Какая стоимость за весь 10-урочный курс + доступ к платформе была бы комфортной?
            </h3>
            <p className="text-sm text-[#2B1A10]/75 mb-5">
              Поможет сформировать честные цены для первого пилотного потока.
            </p>
            <div className="space-y-2.5">
              {BUDGETS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => selectSingleAndAdvance('budget', opt)}
                  className={`w-full text-left border-[3px] border-[#2B1A10] rounded-2xl px-4 py-3.5 text-sm font-bold transition-all cursor-pointer ${
                    data.budget === opt
                      ? 'bg-[#FF6A13] text-[#1B0E05] shadow-[0_3px_0_#2B1A10]'
                      : 'bg-[#FFF8F0] text-[#2B1A10] hover:bg-[#FFEBD8]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 8 && (
          <div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold mb-2">
              Какие у вас главные сомнения или вопросы по курсу?
            </h3>
            <p className="text-sm text-[#2B1A10]/75 mb-5">
              Необязательно — можно пропустить или написать пару слов.
            </p>
            <textarea
              rows={4}
              value={data.concerns}
              onChange={(e) => setData((prev) => ({ ...prev, concerns: e.target.value }))}
              placeholder="Например: подойдёт ли, если ребёнок никогда не писал код? Нужен ли мощный ноутбук?"
              className="w-full border-[3px] border-[#2B1A10] rounded-2xl bg-[#FFF8F0] px-4 py-3 text-sm font-medium text-[#2B1A10] placeholder:text-[#2B1A10]/45 focus:bg-white focus:outline-none"
            />
          </div>
        )}

        {step === 9 && (
          <div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold mb-2">
              Записать ребёнка на бесплатный пилотный демо-урок?
            </h3>
            <p className="text-sm text-[#2B1A10]/75 mb-5">
              Оставьте Telegram или WhatsApp — пригласим на открытый созвон (в группе 6–8 мест).
            </p>
            <input
              type="text"
              value={data.contact}
              onChange={(e) => setData((prev) => ({ ...prev, contact: e.target.value }))}
              placeholder="@username в Telegram или номер WhatsApp"
              className="w-full border-[3px] border-[#2B1A10] rounded-2xl bg-[#FFF8F0] px-4 py-3.5 text-sm font-medium text-[#2B1A10] placeholder:text-[#2B1A10]/45 focus:bg-white focus:outline-none"
            />
            <p className="text-xs font-medium text-[#2B1A10]/65 mt-3">
              Без спама — напишем один раз с датой и ссылкой на созвон.
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-xl border-[2.5px] border-[#2B1A10] bg-[#FEF2F2] px-4 py-2.5 text-xs font-bold text-[#B91C1C]">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Footer Nav */}
      <div className="flex items-center justify-between gap-3 pt-6 mt-6 border-t-[2px] border-dashed border-[#FFD7B8]">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1 || submitting}
          className="nb-btn nb-btn-alt text-sm py-2.5 px-4 disabled:opacity-35 disabled:pointer-events-none"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад
        </button>

        {step < TOTAL_STEPS ? (
          <button
            type="button"
            disabled={!canContinue()}
            onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
            className="nb-btn text-sm py-2.5 px-5 disabled:opacity-40 disabled:pointer-events-none"
          >
            Дальше
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button type="submit" disabled={submitting} className="nb-btn text-sm py-2.5 px-6 disabled:opacity-60">
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Отправляем...
              </>
            ) : (
              'Отправить и попасть на демо'
            )}
          </button>
        )}
      </div>
    </form>
  );
}
