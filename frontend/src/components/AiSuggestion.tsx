import { useRef, useState } from "react";
import { LuCpu, LuFilePenLine } from "react-icons/lu";
import type { Category } from "../types/request";
import { categoryName } from "../ai/categories";

type Props = {
  preview: string;
  categories: Category[];
  selected: string;
  onUse: (id: string, template?: string, detail?: string) => void;
};

export default function AiSuggestion({preview, categories, selected, onUse}: Props) {
  const image = useRef<HTMLImageElement>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [result,setResult] = useState<{label:string; probability:number}>();
  const label = result && categoryName(result.label);
  const match = label && categories.find(c => categoryName(c.category_name) === label);
  const current = categories.find(c => String(c.category_id) === selected);
  const template = current && categoryName(current.category_name);

  const dialog = useRef<HTMLDialogElement>(null);
  const [filled, setFilled] = useState(false);

  const [detail, setDetail] = useState("");

  async function suggest(fill = false) {
    if (!image.current || busy) return;
    const photo = image.current;
    if (fill && filled) return;
    setBusy(true);
    setError("");
    setResult(undefined);
    try {
      const { classify } = await import("../ai/classifier");
      const best = result && fill ? result : (await classify(photo))[0];
      if (image.current !== photo) return;
      setResult(best);
      if (fill) {
        const name = categoryName(best.label);
        const category = name && categories.find(c => categoryName(c.category_name) === name);
        if (category && name) {
          onUse(String(category.category_id), name, detail.trim());
          setFilled(true);
        }
      }
    } catch {
      setError("Couldn’t analyze this photo. Check the model files or choose a category manually.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="rs-assist">
    <img ref={image} src={preview} alt="Request preview" />
    <div>
      <button type="button" disabled={busy} onClick={() => suggest()}>
        <LuCpu /> {busy ? "Thinking…" : "Suggest a category"}
      </button>
      <div aria-live="polite">
        {error}
        {result && (match ?
          <span>Looks like <strong>{label}</strong> ({Math.round(result.probability*100)}% confidence).{" "}
            {selected === String(match.category_id) ? "Selected" :
              <button type="button" className="rs-use" onClick={() => onUse(String(match.category_id))}>Use it</button>}
          </span> : "No matching category. Please select one manually.")}
      </div>
      <button type="button" className="rs-template" disabled={filled || busy || !categories.length}
        onClick={() => dialog.current?.showModal()}>
        <LuFilePenLine /> Fill with AI
      </button>
      <small role="status">
        {filled && "Draft added. Choose another photo to fill again. "}
        {result || filled
          ? "AI can make mistakes. Check the category and request details before submitting."
          : "Uses a local category template and keeps your existing text."}
      </small>
      <dialog ref={dialog} className="rs-confirm" aria-labelledby="rs-question"
        aria-describedby="rs-details" onClick={event => event.stopPropagation()}>
        <h3 id="rs-question">Fill this request with AI?</h3>
        <p id="rs-details">
          {template ? "Use the selected category (" + template + ")"
            : "Use the photo to suggest and select a category"} and fill any blank problem name or
          description? Existing text stays unchanged.
        </p>
        <label className="field">
          <span>What did you notice? (optional)</span>
          <input maxLength={60} value={detail} placeholder="e.g. Flickering hallway lights"
            onChange={e => setDetail(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") e.preventDefault(); }} />
          <small>The model only detects the category. Add a specific issue for a more detailed draft.</small>
        </label>
        <footer style={{marginTop: 16}}>
          <button type="button" className="rs-no" onClick={() => dialog.current?.close()}>No</button>
          <button type="button" onClick={() => {
            dialog.current?.close();
            if (template) {
              onUse(selected, template, detail.trim());
              setError("");
              setFilled(true);
            } else {
              void suggest(true);
            }
          }}>Yes</button>
        </footer>
      </dialog>
    </div>
  </div>;
}

