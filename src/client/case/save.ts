"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Case } from "@/product/cases";
import type { Doc } from "@/product/doc";
import { factsOf } from "@/product/facts";
import { send } from "../send";

/** `check` asks the server to note a new check by the attorney. Nothing else makes one. */
export type Change = (f: (d: Doc) => Doc, check?: boolean) => void;
/** Holds one case on the screen and saves every change on its own, one after the other, so Undo takes back one change. */
export function useCase(first: Case) {
  const [doc, setDoc] = useState(first.doc), [state, setState] = useState<"saved" | "saving" | "error">("saved"), [error, setError] = useState("");
  const latest = useRef(first.doc), queue = useRef<{ doc: Doc; check?: boolean }[]>([]), version = useRef(first.version), running = useRef<Promise<boolean> | null>(null);

  /** Saves now what is not saved yet. True when all is safe on the server. */
  const flush = useCallback((): Promise<boolean> => {
    // With nothing to send the work below would end before `running` is set, and block every later save.
    if (!running.current && !queue.current.length) { setState("saved"); return Promise.resolve(true); }
    return (running.current ??= (async () => {
      try {
        let saved: Case | null = null;
        while (queue.current.length) {
          setState("saving");
          saved = (await send<{ case: Case }>(`/api/cases/${first.id}`, { version: version.current, ...queue.current[0] }, "PUT")).case;
          version.current = saved.version; queue.current.shift();
        }
        // The server may tidy a case, and drops a review that no longer stands.
        if (saved) { latest.current = saved.doc; setDoc(saved.doc); }
        setState("saved"); setError("");
        return true;
      } catch (e) { setState("error"); setError((e as Error).message); return false; } finally { running.current = null; }
    })());
  }, [first.id]);

  const change: Change = useCallback((f, check) => {
    const was = latest.current; let doc = f(was);
    // A changed fact takes the check away here too, so the next change doesn't send it again.
    if (!check && doc.review && JSON.stringify(factsOf(doc)) !== JSON.stringify(factsOf(was))) doc = { ...doc, review: null };
    latest.current = doc; queue.current.push({ doc, check });
    setDoc(latest.current); setState("saving"); void flush();
  }, [flush]);

  const undo = useCallback(async () => {
    if (!(await flush())) return;
    try {
      const out = await send<{ case: Case }>(`/api/cases/${first.id}/undo`, { version: version.current });
      version.current = out.case.version; latest.current = out.case.doc; setDoc(out.case.doc); setError("");
    } catch (e) { setError((e as Error).message); }
  }, [first.id, flush]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (queue.current.length) { void flush(); e.preventDefault(); } };
    window.addEventListener("beforeunload", warn);
    return () => { window.removeEventListener("beforeunload", warn); void flush(); };
  }, [flush]);
  return { doc, change, undo, flush, state, error };
}
