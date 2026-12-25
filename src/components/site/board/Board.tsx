import { BOARD_REVIEWED, COLUMNS, type BoardCard } from "@/data/board";
import { BOARD, type CardText } from "@/data/board-copy";
import { ANCHORS, PATHS, type Locale } from "@/data/locale";
import { isLead, layoutAt, ownState } from "@/lib/board/layout";
import { dateAt, formatAt, timelineFor } from "@/lib/board/time";
import "../styles/axis.css";
import "../styles/board.css";
import { Axis } from "./Axis";
import { BoardStage } from "./BoardStage";

/** The board as it stands today, whole in HTML. With scripts the date on the axis moves the cards. */
export function Board({ locale, today }: { locale: Locale; today: string }) {
  const copy = BOARD[locale];
  const line = timelineFor(today);
  const layout = layoutAt(dateAt(line, line.last), true);
  const words = { since: copy.since, starts: copy.starts, play: copy.play, stop: copy.stop, today: copy.today, now: copy.columns.now };

  return (
    <BoardStage id={ANCHORS.board[locale]} labelledBy="board-title" locale={locale} today={today} words={words}>
      <Axis locale={locale} today={today} copy={copy} />
      <div className="intro">
        <h2 id="board-title">{copy.title}</h2>
        <p className="hint">{copy.hint}</p>
        <button className="btn play" type="button">
          {copy.play}
        </button>
      </div>
      <div className="board">
        {COLUMNS.map((column) => (
          <div key={column} className={`col ${column}`}>
            {column === "now" ? <i className="ground" /> : null}
            <h3>{copy.columns[column]}</h3>
            <ul>
              {layout[column].map((card, index) => (
                <Card key={card.id} card={card} text={copy.cards[card.id]} lead={column === "now" && isLead(card, index, true)} locale={locale} />
              ))}
            </ul>
            {copy.empty[column] ? <p className="none">{copy.empty[column]}</p> : null}
          </div>
        ))}
        {/* Cards that are not on the chosen day wait here. */}
        <ul className="bench" hidden />
      </div>
      {/* Says aloud what the board shows once the date stands still. */}
      <p className="for-readers told" role="status" />
      <p className="reviewed">
        {copy.reviewed} {formatAt(BOARD_REVIEWED, locale)}
      </p>
    </BoardStage>
  );
}

function Card({ card, text, lead, locale }: { card: BoardCard; text: CardText; lead: boolean; locale: Locale }) {
  const href = card.link && (card.link === "ims" ? PATHS.ims[locale] : `#${ANCHORS[card.link][locale]}`);
  return (
    <li className={lead ? "card lead" : "card"} data-id={card.id} data-from={card.from}>
      <h4>{href && !text.link ? <a href={href}>{text.title}</a> : text.title}</h4>
      <p className="body">{text.body}</p>
      <p className="state">
        <i className="mark" />
        <span>{ownState(card, text.state, BOARD[locale].since, locale)}</span>
      </p>
      {href && text.link ? (
        <a className="go" href={href}>
          {text.link}
        </a>
      ) : null}
    </li>
  );
}
