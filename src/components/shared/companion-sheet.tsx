"use client";

import {
  ArrowUp01Icon,
  Cancel01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useAction, useMutation, useQuery } from "convex/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { FunctionPlot } from "#/components/shared/function-plot";
import { MathBlock } from "#/components/shared/math-block";
import { MathField } from "#/components/shared/math-field";
import { MathText } from "#/components/shared/math-text";
import { WidgetView } from "#/components/shared/widget-view";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "#/components/ui/drawer";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "#/components/ui/input-group";
import {
  Popover,
  PopoverAnchor,
  PopoverArrow,
  PopoverContent,
} from "#/components/ui/popover";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "#/components/ui/message-scroller";
import { applyKey } from "#/lib/lessons/math-input";
import { previewText, splitBlocks } from "#/lib/lessons/rich-text";
import {
  emptyResponse,
  isAnswered,
  type Figure,
  type SlideResponse,
  type WidgetConfig,
} from "#/lib/lessons/schema";
import { cn } from "#/lib/utils";
import { api } from "#/server/convex/_generated/api";
import { Id } from "#/server/convex/_generated/dataModel";

type Ask = { prompt: string; widget: WidgetConfig; figure?: Figure } | null;

type From = "them" | "you";

const runGap = (from: From, prev: From | undefined) =>
  prev === undefined ? "" : prev === from ? "mt-1" : "mt-5";

/**
 * Everything worth keeping lives on the server - transcript, parked question,
 * and slides awaiting a verdict - so the drawer unmounting on close costs
 * nothing. Only the draft in the composer is local.
 */
export function CompanionSheet({
  slideId,
  open,
  starters,
  seed,
  onOpenChange,
}: {
  slideId: Id<"learningSlides">;
  open: boolean;
  starters: string[];
  seed: string | null;
  onOpenChange: (next: boolean) => void;
}) {
  const thread = useQuery(api.learning.tutorThread, { slideId });
  const askTutor = useAction(api.lessonGen.askTutor);
  const answerTutor = useAction(api.lessonGen.answerTutor);
  const keep = useMutation(api.learning.keepGenerated);
  const discard = useMutation(api.learning.discardGenerated);

  const box = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState("");
  const [mathOpen, setMathOpen] = useState(false);
  const [latex, setLatex] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [res, setRes] = useState<SlideResponse | null>(null);
  const [typing, setTyping] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const saved = thread?.transcript ?? [];
  const live: Ask = thread?.pending ?? null;
  const unkept = thread?.unkept ?? [];
  const suggestions = thread?.suggestions ?? [];

  // nudges live in the callout by the orb, never in here - the thread only ever
  // holds things actually said
  const lines = [
    ...saved,
    ...(sent ? [{ from: "you" as const, text: sent }] : []),
  ];

  // fresh answer slate whenever the question changes, worked out during render
  const [asked, setAsked] = useState<string | null>(null);
  const key = live?.prompt ?? null;
  if (key !== asked) {
    setAsked(key);
    setRes(live ? emptyResponse(live.widget) : null);
  }

  const send = useCallback(
    async (text: string) => {
      const said = text.trim();
      if (!said) return;
      setSent(said);
      setDraft("");
      setTyping(true);
      setErr(null);
      try {
        await askTutor({ slideId, message: said });
      } catch {
        setErr("couldn't reach your companion - try again");
      } finally {
        setSent(null);
        setTyping(false);
      }
    },
    [askTutor, slideId],
  );

  // a question handed over from the lesson (the Why button) opens straight into
  // an answer instead of a blank sheet. the ref stops a rerender re-asking it.
  const seeded = useRef<string | null>(null);
  useEffect(() => {
    if (!open || !seed || seeded.current === seed) return;
    seeded.current = seed;
    void send(seed);
  }, [open, seed, send]);

  // what they built lands as inline maths at the caret, so a message can be
  // words then maths then words
  const insertMath = () => {
    const field = box.current;
    const tex = latex.trim();
    setMathOpen(false);
    setLatex("");
    if (!tex || !field) return;

    const { value, caret } = applyKey(
      draft,
      field.selectionStart ?? draft.length,
      field.selectionEnd ?? draft.length,
      `\\(${tex}\\) `,
    );
    setDraft(value);
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(caret, caret);
    });
  };

  const answer = async () => {
    if (!res || typing) return;
    setTyping(true);
    setErr(null);
    try {
      await answerTutor({ slideId, response: res });
    } catch {
      setErr("couldn't send that - try again");
    } finally {
      setTyping(false);
    }
  };

  // what the companion reckons they'd say next, or canned openers before
  // there's anything for it to react to
  const chips = suggestions.length ? suggestions : lines.length ? [] : starters;

  const settle = (keeping: boolean) =>
    keeping ? keep({ slideIds: unkept }) : discard({ slideIds: unkept });

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      {/* the lesson runs dark whatever theme the app is on, so pin the tokens */}
      <DrawerContent
        className={cn(
          `dark max-h-[92dvh] text-foreground h-[92dvh] border-none`,
        )}
      >
        <DrawerTitle className="sr-only">Your companion</DrawerTitle>
        <DrawerDescription className="sr-only">
          Ask for help with this slide.
        </DrawerDescription>

        <MessageScrollerProvider
          autoScroll
          defaultScrollPosition="last-anchor"
          scrollPreviousItemPeek={48}
        >
          <MessageScroller className="min-h-0 flex-1 px-2">
            <MessageScrollerViewport>
              {/* spacing lives on the rows, not as a container gap, so a run
                  from one speaker reads as one block and the change of speaker
                  is what you see */}
              <MessageScrollerContent
                aria-busy={typing}
                className="flex flex-col px-2 pt-6 pb-4"
              >
                {/* she speaks as plain text; only the learner's own words get a
                    bubble, so the sheet reads as her talking rather than as two
                    sides of a chat */}
                {lines.map((line, i) => {
                  const mine = line.from === "you";
                  return (
                    <MessageScrollerItem
                      key={`${i}-${line.text.slice(0, 24)}`}
                      messageId={`line-${i}`}
                      scrollAnchor={mine}
                      className={runGap(line.from, lines[i - 1]?.from)}
                    >
                      <div
                        className={cn(
                          "flex min-w-0 max-w-md flex-col gap-0.5",
                          mine && "ml-auto items-end",
                        )}
                      >
                        {/* their own maths stays inside the bubble - previewText
                            drops any display form to inline so nothing shows up
                            as raw latex. hers gets lifted onto its own line. */}
                        {mine ? (
                          <Bubble
                            variant="tinted"
                            align="end"
                            className=" text-base font-semibold"
                          >
                            <BubbleContent className="border-2 rounded-xl border-primary/20">
                              <MathText>{previewText(line.text)}</MathText>
                            </BubbleContent>
                          </Bubble>
                        ) : (
                          <div className="max-w-md">
                            {splitBlocks(line.text).map((block, j) =>
                              block.kind === "math" ? (
                                <MathBlock key={j} tex={block.tex} />
                              ) : (
                                <MathText
                                  key={j}
                                  className="block text-lg text-muted-foreground"
                                >
                                  {block.text}
                                </MathText>
                              ),
                            )}
                          </div>
                        )}
                      </div>
                    </MessageScrollerItem>
                  );
                })}

                {typing && (
                  <MessageScrollerItem
                    messageId="typing"
                    className={runGap("them", lines.at(-1)?.from)}
                  >
                    <p className="text-xl text-muted-foreground/60">
                      thinking…
                    </p>
                  </MessageScrollerItem>
                )}

                {err && (
                  <MessageScrollerItem messageId="error" className="mt-5">
                    <p className="text-destructive">{err}</p>
                  </MessageScrollerItem>
                )}
                {!live && !unkept.length && !typing && chips.length > 0 && (
                  <MessageScrollerItem messageId="chips" className="mt-5">
                    <div className="ml-auto flex max-w-xs flex-wrap justify-end pt-6 items-end gap-1">
                      {chips.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => void send(chip)}
                          className="rounded-xl border-2 border-b-4 cursor-pointer hover:border-muted-foreground duration-300 transition-all hover:text-foreground bg-white/8 px-3.5 py-2 text-right text-base font-semibold text-muted-foreground active:bg-white/15"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </MessageScrollerItem>
                )}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton className="absolute inset-x-0 bottom-2 mx-auto" />
          </MessageScroller>
        </MessageScrollerProvider>

        {/* the keypad is fixed to the bottom of the viewport, so the composer
            has to clear its height or it sits underneath it */}
        <div
          className={cn(
            "flex shrink-0 flex-col gap-3 pt-2",
            mathOpen && "pb-64",
          )}
        >
          {live && res ? (
            <>
              {live.figure?.kind === "plot" && (
                <div className="flex justify-center">
                  <FunctionPlot plot={live.figure} />
                </div>
              )}
              <div className="flex justify-center">
                <WidgetView
                  widget={live.widget}
                  res={res}
                  locked={typing}
                  onChange={setRes}
                />
              </div>
              <Button
                size="lg"
                onClick={answer}
                disabled={!isAnswered(res) || typing}
                className="rounded-full"
              >
                Answer
              </Button>
            </>
          ) : unkept.length ? (
            <>
              <p className="text-muted-foreground">
                Keep {unkept.length === 1 ? "this" : "these"} in your lesson?
              </p>
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => settle(false)}
                  className="flex-1 rounded-full"
                >
                  No thanks
                </Button>
                <Button
                  size="lg"
                  onClick={() => settle(true)}
                  className="flex-1 rounded-full"
                >
                  Keep it
                </Button>
              </div>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(draft);
              }}
              className="mx-auto w-full"
            >
              {/* the composer never goes away - the maths field floats over
                  it, so you can still see what you're adding to */}
              <Popover open={mathOpen} onOpenChange={setMathOpen}>
                <PopoverContent
                  side="top"
                  align="center"
                  sideOffset={12}
                  className="w-[min(26rem,94vw)] gap-2 p-2"
                  onOpenAutoFocus={(e) => e.preventDefault()}
                  onCloseAutoFocus={(e) => e.preventDefault()}
                  onInteractOutside={(e) => e.preventDefault()}
                >
                  <MathField value={latex} onChange={setLatex} onSubmit={insertMath}>
                    <InputGroupButton
                      onPointerDown={(e) => {
                        e.preventDefault();
                        setMathOpen(false);
                        setLatex("");
                      }}
                      size="icon-sm"
                      aria-label="Close maths"
                      className="size-10 rounded-full"
                    >
                      <HugeiconsIcon icon={Cancel01Icon} />
                    </InputGroupButton>
                    <InputGroupButton
                      onPointerDown={(e) => {
                        e.preventDefault();
                        insertMath();
                      }}
                      variant="default"
                      size="icon-sm"
                      disabled={!latex.trim()}
                      aria-label="Add to message"
                      className="size-10 rounded-full"
                    >
                      <HugeiconsIcon icon={Tick02Icon} />
                    </InputGroupButton>
                  </MathField>
                  <PopoverArrow className="size-2.5" />
                </PopoverContent>

                <PopoverAnchor asChild>
                  <InputGroup
                    onPointerDown={(e) => {
                      if ((e.target as HTMLElement).closest("button")) return;
                      box.current?.focus();
                    }}
                    className="mx-auto max-w-md"
                  >
                  <InputGroupTextarea
                    ref={box}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void send(draft);
                      }
                    }}
                    placeholder="How can I help?"
                    rows={1}
                    enterKeyHint="send"
                    autoCapitalize="sentences"
                    className="max-h-32 min-h-11 py-2.5"
                  />
                  <InputGroupAddon
                    align="inline-end"
                    className="self-end pb-1.5"
                  >
                    <InputGroupButton
                      onPointerDown={(e) => {
                        e.preventDefault();
                        setMathOpen(true);
                      }}
                      size="icon-sm"
                      aria-label="Write maths"
                      className="size-10 rounded-full text-base"
                    >
                      √x
                    </InputGroupButton>
                    <InputGroupButton
                      type="submit"
                      variant="default"
                      size="icon-sm"
                      disabled={!draft.trim() || typing}
                      aria-label="Ask"
                      className="size-10 rounded-full"
                    >
                      <HugeiconsIcon icon={ArrowUp01Icon} />
                    </InputGroupButton>
                  </InputGroupAddon>
                  </InputGroup>
                </PopoverAnchor>
              </Popover>
            </form>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
