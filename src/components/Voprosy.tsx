// Блок «Вопросы». Макеты BlokVoprosy и BlokVoprosyTel, правлены 08.10.2026 по
// разбору Impeccable. До 28.10.2026 слева стояла оливковая карточка «Как
// проходит первая встреча»; решение владелицы - она стала первым вопросом
// списка, раскрытым сразу, а слева остался заголовок блока.
//
// Вопросы раскрываются штатными <details>: они работают без JavaScript,
// с клавиатуры и сами сообщают экранному диктору, открыты или нет.

import Link from "next/link";
import type { ReactNode } from "react";

const VOPROSY: { q: string; a: ReactNode }[] = [
  {
    q: "Как проходит первая встреча?",
    a: (
      <div className="flex flex-col gap-3">
        <p className="m-0">
          На первой встрече мы знакомимся. Вы рассказываете, что происходит, я
          слушаю и спрашиваю. В конце говорю, как вижу вашу ситуацию и с чем
          здесь можно работать, и мы договариваемся о постоянном времени
          встреч.
        </p>
        <p className="m-0">
          Терапия - это путь: изменения складываются постепенно, от встречи к
          встрече. Сколько встреч понадобится именно вам, заранее сказать
          невозможно - это индивидуально. Во многом это зависит от вашего
          состояния и от того, как складываются наши отношения.
        </p>
      </div>
    ),
  },
  { q: "Как часто встречаемся?", a: "В терапевтическом сеттинге рекомендуется встречаться раз в неделю, в определённое время. Регулярность важна: пропуски влияют на эффективность и ход работы." },
  { q: "Нужно ли включать камеру?", a: "Да. На онлайн-встречах мы видим друг друга - без этого работа по видеосвязи не получается." },
  { q: "Что если нужно перенести или отменить встречу?", a: "Предупредите заранее. Если до встречи остаётся меньше 24 часов, она оплачивается полностью: это время закреплено за вами, и занять его кем-то другим я уже не успею. Это правило - часть рамки терапии, оно одинаково для всех." },
  { q: "Как оплачивать?", a: "Переводом. Первая встреча - по предоплате. Дальше можно платить после каждой встречи или пакетом." },
  { q: "Это конфиденциально?", a: "Да. Всё, что вы рассказываете, остаётся между нами." },
  // Отдельный вопрос про контракт - решение владелицы 28.10.2026. Ответ
  // пересказывает вступление и разделы самого контракта (/kontrakt).
  {
    q: "Какие правила у нашей работы?",
    a: (
      <div className="flex flex-col gap-3">
        <p className="m-0">
          Правила записаны в психотерапевтическом контракте: как часто мы
          встречаемся, как завершается терапия, какие методы я использую,
          противопоказания, оплата и конфиденциальность. Их можно обсуждать на
          встречах. Контракт можно прочитать, скачать или распечатать заранее.
        </p>
        {/* Ссылка - как ссылки на сканы дипломов в «Обо мне»: подчёркнутая,
            нажатие 44 px за счёт полей. */}
        <Link
          href="/kontrakt"
          className="-my-3 self-start py-3 text-oliva underline underline-offset-4"
        >
          Психотерапевтический контракт
        </Link>
      </div>
    ),
  },
];

export function Voprosy() {
  return (
    <section className="overflow-hidden">
      <div className="mx-auto flex max-w-[1440px] max-lg:max-w-[640px] flex-col gap-2 px-4 py-12 lg:flex-row lg:gap-12 xl:gap-20 lg:px-[min(5.56vw,80px)] lg:py-[72px]">
        <h2 className="m-0 text-[28px] font-extrabold lg:w-[40%] xl:w-[480px] lg:shrink-0 lg:text-[46px] lg:tracking-[-0.02em]">
          Вопросы
        </h2>
        <div className="flex flex-1 flex-col">
          <div className="flex flex-col">
            {VOPROSY.map((v, k) => (
              <details key={v.q} open={k === 0} className="group border-t border-liniya">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-bold lg:text-lg [&::-webkit-details-marker]:hidden">
                  <span>{v.q}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-solnce text-xl"
                  >
                    <span className="group-open:hidden">+</span>
                    <span className="hidden group-open:inline">−</span>
                  </span>
                </summary>
                <div className="pr-12 pb-5 text-[15px] leading-[1.6] text-abzac lg:text-[17px]">{v.a}</div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
