"use client";

import { getStreamLabels, sanitizePlainText, shouldSubmitComposerKey } from "@cards/core";
import type { CardSpec, LocalizedText, StreamTurn } from "@cards/core";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { SharedArchetypeCardProps } from "./archetypes.js";
import { textOf } from "./internal.js";
import { CardsCard } from "./primitives.js";
import { CardView } from "./views.js";

export interface CardsStreamProps extends SharedArchetypeCardProps {
  turns: readonly StreamTurn[];
  emptySlot?: ReactNode;
  composer?: ReactNode;
  renderGroundedCard?: (card: CardSpec, turn: StreamTurn) => ReactNode;
}

export function CardsStream({
  turns,
  emptySlot,
  composer,
  children,
  renderGroundedCard,
  ...cardProps
}: CardsStreamProps) {
  const { locale, fallbackLocale, onAction } = cardProps;
  const labels = getStreamLabels(locale ?? fallbackLocale);
  const t = (value: LocalizedText) => textOf(value, locale, fallbackLocale);

  return (
    <CardsCard {...cardProps} archetype="stream">
      <div className="cards-stream__viewport">
        <div className="cards-stream__feed" role="log" aria-live="polite" aria-label={labels.log} tabIndex={0}>
          {turns.length === 0 && (emptySlot ?? (
            cardProps.emptyState && <p className="cards-stream__body">{t(cardProps.emptyState.message)}</p>
          ))}
          {turns.map((turn) => {
            const grounded = turn.groundedCards?.filter((card) => card.type !== "stream");
            return (
              <article key={turn.id} className="cards-stream__turn" data-cards-role={turn.role}
                data-cards-turn-status={turn.status} data-cards-turn-id={turn.id}>
                <header className="cards-stream__turn-header">
                  <span className="cards-stream__role">{labels[turn.role]}</span>
                  {turn.author !== undefined && <span>{t(turn.author)}</span>}
                  {turn.timestamp !== undefined && (
                    <time className="cards-stream__timestamp">{sanitizePlainText(turn.timestamp)}</time>
                  )}
                  {turn.status !== undefined && turn.status !== "complete" && (
                    <span className="cards-stream__turn-status">{labels[turn.status]}</span>
                  )}
                </header>
                <p className="cards-stream__body">{t(turn.content)}</p>
                {turn.toolEvents !== undefined && turn.toolEvents.length > 0 && (
                  <ul className="cards-stream__tools" role="list" aria-label={labels.tools}>
                    {turn.toolEvents.map((tool) => (
                      <li key={tool.id} className="cards-stream__tool">
                        <span>{t(tool.label)}</span>
                        <span className="cards-stream__tool-status" data-cards-tool-status={tool.status}>
                          {labels[tool.status]}
                        </span>
                        {tool.detail !== undefined && <span>{t(tool.detail)}</span>}
                      </li>
                    ))}
                  </ul>
                )}
                {grounded !== undefined && grounded.length > 0 && (
                  <div className="cards-stream__grounded">
                    {grounded.map((card, index) => (
                      <div key={`${card.id}:${index}`}>
                        {renderGroundedCard ? renderGroundedCard(card, turn) : (
                          <CardView spec={card} locale={locale} fallbackLocale={fallbackLocale} onAction={onAction} validate={false} />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
        {composer ?? children}
      </div>
    </CardsCard>
  );
}

export interface CardsComposerProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  onAbort?: () => void;
  placeholder?: LocalizedText | undefined;
  submitLabel?: LocalizedText | undefined;
  stopLabel?: LocalizedText | undefined;
  hint?: LocalizedText | undefined;
  streaming?: boolean | undefined;
  disabled?: boolean;
  leadingSlot?: ReactNode;
  trailingSlot?: ReactNode;
  locale?: string | undefined;
  fallbackLocale?: string | undefined;
}

function growInput(input: HTMLTextAreaElement) {
  input.style.height = "0px";
  input.style.height = `${input.scrollHeight}px`;
}

export function CardsComposer({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onAbort,
  placeholder,
  submitLabel,
  stopLabel,
  hint,
  streaming = false,
  disabled = false,
  leadingSlot,
  trailingSlot,
  locale,
  fallbackLocale,
}: CardsComposerProps) {
  const [draft, setDraft] = useState(defaultValue);
  const content = value ?? draft;
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const hintId = useId();
  const labels = getStreamLabels(locale ?? fallbackLocale);
  const t = (label: LocalizedText) => textOf(label, locale, fallbackLocale);

  useEffect(() => {
    if (inputRef.current) growInput(inputRef.current);
  }, [content]);

  useEffect(() => {
    const input = inputRef.current;
    if (!input || typeof ResizeObserver !== "function") return;
    let width = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width !== width) {
        width = entry.contentRect.width;
        growInput(input);
      }
    });
    observer.observe(input);
    return () => observer.disconnect();
  }, []);

  const setValue = (next: string) => {
    if (value === undefined) setDraft(next);
    onValueChange?.(next);
  };

  const submit = (raw: string) => {
    const message = raw.trim();
    if (disabled || streaming || !onSubmit || !message) return;
    onSubmit(message);
    if (value === undefined) setValue("");
  };

  return (
    <form className="cards-composer" onSubmit={(event) => {
      event.preventDefault();
      submit(content);
    }}>
      <div className="cards-composer__frame">
        {leadingSlot !== undefined && <div className="cards-composer__leading">{leadingSlot}</div>}
        <textarea
          ref={inputRef}
          className="cards-composer__input"
          rows={1}
          aria-label={labels.input}
          aria-describedby={hint === undefined ? undefined : hintId}
          placeholder={placeholder === undefined ? undefined : t(placeholder)}
          value={content}
          disabled={disabled}
          onChange={(event) => setValue(event.currentTarget.value)}
          onKeyDown={(event) => {
            const current = event.currentTarget.value;
            if (disabled || streaming || !onSubmit || !shouldSubmitComposerKey(event.nativeEvent, current)) return;
            event.preventDefault();
            submit(current);
          }}
        />
        <div className="cards-composer__actions">
          {trailingSlot}
          {streaming ? (
            <button key="stop" type="button" className="cards-button" disabled={disabled || !onAbort} onClick={onAbort}>
              {stopLabel === undefined ? labels.stop : t(stopLabel)}
            </button>
          ) : (
            <button key="send" type="submit" className="cards-button cards-button--primary"
              disabled={disabled || !onSubmit || content.trim().length === 0}>
              {submitLabel === undefined ? labels.send : t(submitLabel)}
            </button>
          )}
        </div>
      </div>
      {hint !== undefined && <p id={hintId} className="cards-composer__meta">{t(hint)}</p>}
    </form>
  );
}
