// Блок «Первая встреча и вопросы». Макеты BlokVoprosy и BlokVoprosyTel,
// правлены 08.10.2026 по разбору Impeccable. Солнце в карточке и пустое место
// под ним для него убраны 20.10.2026 - решение владелицы: карточка по тексту.
//
// Вопросы раскрываются штатными <details>: они работают без JavaScript,
// с клавиатуры и сами сообщают экранному диктору, открыты или нет.

import Link from "next/link";

const VOPROSY = [
  { q: "Как часто встречаемся?", a: "В терапевтическом сеттинге рекомендуется встречаться раз в неделю, в определённое время. Регулярность важна: пропуски влияют на эффективность и ход работы." },
  { q: "Нужно ли включать камеру?", a: "Да. На онлайн-встречах мы видим друг друга - без этого работа по видеосвязи не получается." },
  { q: "Что если нужно перенести или отменить встречу?", a: "Предупредите заранее. Если до встречи остаётся меньше 24 часов, она оплачивается полностью: это время закреплено за вами, и занять его кем-то другим я уже не успею. Это правило - часть рамки терапии, оно одинаково для всех." },
  { q: "Как оплачивать?", a: "Переводом. Первая встреча - по предоплате. Дальше можно платить после каждой встречи или пакетом." },
  { q: "Это конфиденциально?", a: "Да. Всё, что вы рассказываете, остаётся между нами." },
];

export function Voprosy() {
  return (
    <section className="overflow-hidden">
      <div className="mx-auto flex max-w-[1440px] max-lg:max-w-[640px] flex-col gap-7 px-4 py-12 lg:flex-row lg:gap-12 xl:gap-20 lg:px-[min(5.56vw,80px)] lg:py-[72px]">
        {/* Карточка свёрнута до заголовка, текст - по нажатию (28.10.2026,
            просьба владелицы: в рамке было слишком много текста). Штатный
            <details>, как у вопросов справа. */}
        <details className="na-olive group self-start rounded-[20px] bg-oliva text-krem lg:w-[40%] xl:w-[480px] lg:shrink-0 lg:rounded-[22px]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 lg:p-9 [&::-webkit-details-marker]:hidden">
            <h2 className="m-0 text-[22px] leading-[1.2] font-extrabold lg:text-[30px]">
              Как проходит первая встреча
            </h2>
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-solnce text-xl text-tekst"
            >
              <span className="group-open:hidden">+</span>
              <span className="hidden group-open:inline">−</span>
            </span>
          </summary>
          <div className="-mt-3 flex flex-col gap-3 px-6 pb-6 lg:-mt-5 lg:gap-4 lg:px-9 lg:pb-9">
          <p className="m-0 text-[15px] leading-[1.55] text-abzac-oliva lg:text-[17px] lg:leading-[1.6]">
            На первой встрече мы знакомимся. Вы рассказываете, что происходит, я
            слушаю и спрашиваю. В конце говорю, как вижу вашу ситуацию и с чем
            здесь можно работать, и мы договариваемся о постоянном времени
            встреч.
          </p>
          <p className="m-0 text-[15px] leading-[1.55] text-abzac-oliva lg:text-[17px] lg:leading-[1.6]">
            Терапия - это путь: изменения складываются постепенно, от встречи к
            встрече. Сколько встреч понадобится именно вам, заранее сказать
            невозможно - это индивидуально. Во многом это зависит от вашего
            состояния и от того, как складываются наши отношения.
          </p>
          {/* Ссылка на контракт - как ссылки на сканы дипломов в «Обо мне»:
              небольшая, подчёркнутая, нажатие 44 px за счёт полей (28.10.2026). */}
          <Link
            href="/kontrakt"
            className="-my-3 self-start py-3 text-[15px] text-krem underline underline-offset-4 lg:text-base"
          >
            психотерапевтический контракт
          </Link>
          </div>
        </details>

        <div className="flex flex-1 flex-col">
          <h2 className="m-0 mb-2 text-[28px] font-extrabold lg:mb-6 lg:text-[46px] lg:tracking-[-0.02em]">
            Вопросы
          </h2>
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
