import { useRef, useState } from "react";
import { LuCpu, LuFilePenLine } from "react-icons/lu";
import type { Category } from "../types/request";
import { categoryName } from "../ai/categories";

type Props = {
  preview: string;
  categories: Category[];
  selected: string;
  onUse: (id: string, template?: string) => void;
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

  async function suggest() {
    if (!image.current || busy) return;
    setBusy(true);
    setError("");
    setResult(undefined);
    try {
      const { classify } = await import("../ai/classifier");
      setResult((await classify(image.current))[0]);
    } catch {
      setError("Couldn’t analyze this photo. Check the model files or choose a category manually.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="rs-assist">
    <img ref={image} src={preview} alt="Request preview" />
    <div>
      <button type="button" disabled={busy} onClick={suggest}>
        <LuCpu /> {busy ? "Thinking…" : "Suggest a category"}
      </button>
      <div aria-live="polite">
        {error}
        {result && (match ?
          <span>Looks like <strong>{label}</strong> ({Math.round(result.probability*100)}% confidence).{" "}
            <button type="button" className="rs-use" onClick={() => onUse(String(match.category_id))}>Use it</button>
          </span> : "No matching category. Please select one manually.")}
      </div>
      <button type="button" className="rs-template" disabled={!template || busy}
        onClick={() => onUse(selected,template)}><LuFilePenLine /> Fill blank fields</button>
      <small>{template ? "Uses the selected category’s template. Review priority before sending." : "Choose a category to use a template."}</small>
    </div>
  </div>;
}
