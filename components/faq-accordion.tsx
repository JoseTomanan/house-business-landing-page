"use client";

import { ChevronDown } from "lucide-react";
import { Accordion } from "radix-ui";
import { useState } from "react";
import { FAQS } from "@/constants";

export function FaqAccordion() {
  const [openQuestion, setOpenQuestion] = useState("");

  return (
    <Accordion.Root
      type="single"
      collapsible
      value={openQuestion}
      onValueChange={setOpenQuestion}
      className="faq-accordion border-t border-line"
    >
      {FAQS.map(({ question, answer }) => (
        <Accordion.Item key={question} value={question} className="border-b border-line">
          <Accordion.Header>
            <Accordion.Trigger className="faq-trigger tap-control flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-4 pr-2 text-left font-semibold sm:text-lg">
              {question}
              <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-lagoon" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content forceMount inert={openQuestion !== question} className="faq-answer">
            <div className="overflow-hidden">
              <p className="max-w-prose pb-5 pr-11 text-sm leading-relaxed text-muted-ink sm:text-base">
                {answer}
              </p>
            </div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
