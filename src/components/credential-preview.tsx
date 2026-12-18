"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { externalLinkProps } from "@/content/external-links";
import type { Credential } from "@/content/restored";
import { easeOut, layoutSpring } from "./motion/presets";

export function CredentialPreview({ item }: { item: Credential }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (visible) closeButton.current?.focus();
  }, [visible]);

  function close() {
    if (reduced) dialog.current?.close();
    setVisible(false);
  }

  return <>
    <button ref={opener} type="button" className="button button-outline credential-preview"
      onClick={() => {
        setVisible(true);
        dialog.current?.showModal();
      }}>Preview credential</button>
    <dialog ref={dialog} className="credential-dialog" aria-label={item.title}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClose={() => { setVisible(false); opener.current?.focus(); }}>
      <AnimatePresence onExitComplete={() => dialog.current?.close()}>
        {visible && <m.div key="credential" className="credential-dialog-content"
          initial={reduced ? false : { opacity: .25, scale: .94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, scale: .97, y: 8, transition: { duration: .16, ease: easeOut } }}
          transition={layoutSpring}>
          <div className="credential-dialog-header">
            <p className="eyebrow"><span />{item.group}</p>
            <button ref={closeButton} type="button" className="theme-button" aria-label="Close credential preview" onClick={close}>×</button>
          </div>
          <h3>{item.title}</h3>
          <p>{item.issuer} · {item.date}</p>
          {item.credential && <a className="text-link" href={item.credential} {...externalLinkProps}>Open issuer’s credential page ↗</a>}
        </m.div>}
      </AnimatePresence>
    </dialog>
  </>;
}
