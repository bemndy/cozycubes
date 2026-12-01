"use client";

import { useEffect, useState } from "react";
import { AsciiRule } from "./ui/AsciiRule";
import { IconButton } from "./ui/IconButton";
import {
  ClearGlyph,
  GitGlyph,
  ContactGlyph,
  PrivacyGlyph,
  SecurityGlyph,
  TermsGlyph,
} from "./ui/Glyphs";
import { ChangelogDialog } from "./ChangelogDialog";
import { ClearSessionConfirm } from "./ClearSessionConfirm";
import { InfoDialog, type InfoTopic } from "./InfoDialog";
import type { ComponentType } from "react";
import type { SupportedCubeSize } from "@/lib/scramble-gen";

interface FooterProps {
  cubeSize: SupportedCubeSize;
  solveCount: number;
  onClearSession: () => void;
  /** Focus mode — the chrome recedes while the pointer is at rest. */
  dimmed: boolean;
}

type OpenPanel = "changelog" | "clear-session" | InfoTopic | null;

const INFO_ITEMS: {
  topic: InfoTopic;
  label: string;
  Glyph: ComponentType<{ className?: string }>;
}[] = [
  { topic: "contact", label: "contact", Glyph: ContactGlyph },
  { topic: "terms", label: "terms", Glyph: TermsGlyph },
  { topic: "privacy", label: "privacy", Glyph: PrivacyGlyph },
  { topic: "security", label: "security", Glyph: SecurityGlyph },
];

/**
 * Bottom bar: the informational surfaces on the left, session telemetry on the
 * right.
 *
 * Every item here is glyph *and* text — these are read-once destinations, and a
 * row of unlabelled glyphs would make the user hover each one to find out what
 * it is. The header's controls take the opposite treatment for the opposite
 * reason.
 *
 * They open dialogs rather than navigating. Keeping the user on the timer is
 * the point, and the alternative today would be four links to routes that don't
 * exist yet.
 */
export function Footer({ cubeSize, solveCount, onClearSession, dimmed }: FooterProps) {
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const close = () => setOpenPanel(null);

  return (
    <>
      <footer
        // See Header: inert keeps hidden controls out of the tab order.
        inert={dimmed}
        className="fixed inset-x-0 bottom-0 z-30 flex h-24 items-center transition-opacity duration-500"
        // Back to 400 from the body's inherited 300 — see Header.
        style={{ opacity: dimmed ? 0 : 1, fontWeight: 400 }}
      >
        {/* Same measure as the header. Links pinned left, session pinned right,
            and at lg and up the width left over between them is carried by the
            rule rather than by empty space. */}
        <div className="bar-inner">
          <div className="flex items-center justify-between gap-6">
            <nav className="flex items-center gap-3 lg:gap-6">
              <IconButton
                label="changelog"
                showText
                onClick={() => setOpenPanel("changelog")}
                expanded={openPanel === "changelog"}
              >
                <GitGlyph />
              </IconButton>

              {INFO_ITEMS.map(({ topic, label, Glyph }) => (
                <IconButton
                  key={topic}
                  label={label}
                  showText
                  onClick={() => setOpenPanel(topic)}
                  expanded={openPanel === topic}
                >
                  <Glyph />
                </IconButton>
              ))}

              <IconButton
                label="clear session"
                showText
                onClick={() => setOpenPanel("clear-session")}
                expanded={openPanel === "clear-session"}
                disabled={solveCount === 0}
              >
                <ClearGlyph />
              </IconButton>
            </nav>

            {/*
              Fills the slack between the two groups rather than leaving it
              blank. The bar's two halves read as one row of chrome with a line
              running through them, which is the detail the footer was missing —
              and it costs no layout: see .ascii-rule for why it can only ever
              take space the nav and the readout have already left.

              Wide desktop only — .ascii-rule carries that gate itself, on the
              same 1440px boundary as the --bar-width step that decides whether
              there is room for it at all, so there is no breakpoint utility to
              keep in sync here.
            */}
            <AsciiRule />

            <SessionReadout solveCount={solveCount} />
          </div>
        </div>
      </footer>

      <ChangelogDialog open={openPanel === "changelog"} onClose={close} />
      {INFO_ITEMS.map(({ topic }) => (
        <InfoDialog
          key={topic}
          topic={topic}
          open={openPanel === topic}
          onClose={close}
        />
      ))}
      <ClearSessionConfirm
        open={openPanel === "clear-session"}
        onClose={close}
        onConfirm={onClearSession}
        cubeSize={cubeSize}
        solveCount={solveCount}
      />
    </>
  );
}

/**
 * Isolated so its per-second tick re-renders only this line rather than the
 * whole footer and every icon button in it.
 */
function SessionReadout({ solveCount }: { solveCount: number }) {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const hh = String(Math.floor(elapsedSec / 3600)).padStart(2, "0");
  const mm = String(Math.floor((elapsedSec % 3600) / 60)).padStart(2, "0");
  const ss = String(elapsedSec % 60).padStart(2, "0");

  return (
    <div className="flex shrink-0 items-center gap-3 font-mono text-mini lg:text-body">
      <span
        aria-hidden="true"
        className="size-1 shrink-0 rounded-full"
        style={{ background: "var(--accent)" }}
      />
      {/* tabular-nums keeps the counter from reflowing as digits change. */}
      <span className="tabular-nums" style={{ color: "var(--ink-dim)" }}>
        {solveCount} solves
      </span>
      <span aria-hidden="true" style={{ color: "var(--ink-faint)" }}>
        /
      </span>
      <span className="tabular-nums" style={{ color: "var(--ink-dim)" }}>
        {hh}:{mm}:{ss}
      </span>
    </div>
  );
}
