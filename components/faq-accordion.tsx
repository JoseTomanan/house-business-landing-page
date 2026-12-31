"use client";

import { ChevronDown } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { FAQS } from "@/constants";

export function FaqAccordion() {
  const [openQuestion, setOpenQuestion] = useState("");

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (!(event.target instanceof HTMLButtonElement)) return;
    const triggers = Array.from(event.currentTarget.querySelectorAll("button"));
    const index = triggers.indexOf(event.target);
    const last = triggers.length - 1;
    const destinations: Record<string, number> = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    triggers[destinations[event.key]].focus();
  }

  return (
    <div onKeyDown={navigate} className="faq-accordion border-t border-line">
      {FAQS.map(({ question, answer }, index) => {
        const open = openQuestion === question;
        return (
          <div key={question} className="border-b border-line">
            <h3>
              <button
                type="button"
                id={`faq-question-${index}`}
                aria-expanded={open}
                aria-controls={`faq-answer-${index}`}
                onClick={() => setOpenQuestion(open ? "" : question)}
                className="faq-trigger tap-control flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 py-4 pr-2 text-left text-pretty leading-snug font-semibold sm:text-lg"
              >
                {question}
                <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-lagoon" />
              </button>
            </h3>
            <div
              id={`faq-answer-${index}`}
              role="region"
              aria-labelledby={`faq-question-${index}`}
              data-state={open ? "open" : "closed"}
              inert={!open}
              className="faq-answer"
            >
              <div className="overflow-hidden">
                <p className="max-w-prose pb-5 pr-10 leading-relaxed text-muted-ink">
                  {answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
