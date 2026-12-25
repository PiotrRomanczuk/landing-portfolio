"use client";

import { useRef } from "react";
import { STRUMMY_PARTS, type StrummyCopy, type StrummyPart } from "@/data/strummy";
import { ProductScreen, SCREEN_IDS } from "./ProductScreen";
import { screenOf, useTour } from "./useTour";

/** A mouse that only crosses the list on its way elsewhere should not turn the screens over. */
const INTENT_MS = 110;

/** The list of parts and the screen of the chosen one. */
export function StrummyTour({ copy }: { copy: StrummyCopy }) {
  const figure = useRef<HTMLElement>(null);
  const intent = useRef(0);
  const { chosen, shown, isNear, pick, fetchAll } = useTour(figure);
  const top = screenOf(shown.part);
  const captions = [copy.whole, ...STRUMMY_PARTS.map(({ id }) => copy.parts[id].shows)];
  const caption = shown.part ? copy.parts[shown.part.id].shows : copy.whole;

  const hover = (part: StrummyPart) => {
    clearTimeout(intent.current);
    intent.current = window.setTimeout(() => pick(part), INTENT_MS);
  };

  /**
   * On a phone the picture stands above the list: it comes back into view when a part is chosen. Under a mouse the list has to
   * stay where it is, or the pointer would stand on another part and choose that one.
   */
  const choose = (part: StrummyPart) => {
    pick(part).then(fetchAll);
    if (matchMedia("(hover: none)").matches) figure.current?.scrollIntoView({ block: "nearest" });
  };

  return (
    <>
      <ul
        className="parts"
        onPointerEnter={(event) => event.pointerType === "mouse" && fetchAll()}
        onPointerLeave={() => clearTimeout(intent.current)}
      >
        {STRUMMY_PARTS.map((part) => (
          <li key={part.id}>
            <button
              type="button"
              aria-pressed={chosen === part}
              onClick={() => choose(part)}
              onPointerEnter={(event) => event.pointerType === "mouse" && hover(part)}
            >
              <i className={`mark ${part.status}`} />
              <b>{copy.parts[part.id].name}</b>
              <span className="status">{copy.statuses[part.status]}</span>
            </button>
          </li>
        ))}
      </ul>
      <figure className="screen" ref={figure}>
        <div className="frame">
          {SCREEN_IDS.map((id) =>
            isNear || id === top ? (
              <ProductScreen
                key={id}
                id={id}
                alt={copy.screens[id]}
                layer={id === top ? "top" : id === shown.under ? "under" : "off"}
                part={id === top ? shown.part : null}
              />
            ) : null,
          )}
        </div>
        <figcaption>
          {/* All of them lie in one place, so the tallest sets the height and the list never moves under a finger. */}
          <div className="shows" role="status">
            {captions.map((text) => (
              <p key={text} data-on={text === caption || undefined}>
                {text}
              </p>
            ))}
          </div>
          <p className="source">{copy.source}</p>
        </figcaption>
      </figure>
    </>
  );
}
