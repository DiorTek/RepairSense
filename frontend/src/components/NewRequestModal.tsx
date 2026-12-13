import { useRef } from "react";
import AiSuggestion from "./AiSuggestion";
import { categoryName } from "../ai/categories";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { LuX } from "react-icons/lu";

import type {
  NewRequestInput,
  Category,
} from "../types/request";

import { getCategories } from "../services/api";

import "./NewRequestModal.css";

type NewRequestModalProps = {
  onClose: () => void;
  onSubmit: (input: NewRequestInput) => void | Promise<void>;
};

type FormState = Omit<NewRequestInput, "photo">;

const emptyForm: FormState = {
  title: "",
  location: "",
  description: "",
  category_id: "",
  priority_id: "2",
};

function NewRequestModal({
  onClose,
  onSubmit,
}: NewRequestModalProps) {
  const [form, setForm] = useState<FormState>(emptyForm);

  const [categories, setCategories] = useState<Category[]>([]);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Retrieve categories from MySQL
  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const data = await getCategories();

        if (!active) return;

        setCategories(data.filter(c => categoryName(c.category_name)));
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load categories."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  // Close on Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !saving) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, saving]);

  // Generate photo preview
  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(photo);
    setPreview(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [photo]);



  const generated = useRef(new Set<string>());

  function handleChange(
    e: ChangeEvent<
      HTMLInputElement |
      HTMLSelectElement |
      HTMLTextAreaElement
    >
  ) {
    const { name, value } = e.target;
    generated.current.delete(name);

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
  const file = e.target.files?.[0] ?? null;
  const clear = new Set(generated.current);
  generated.current.clear();
  setForm(prev => ({
    ...prev,
    title: clear.has("title") ? "" : prev.title,
    description: clear.has("description") ? "" : prev.description,
    category_id: clear.has("category_id") ? "" : prev.category_id,
  }));

  if (!file) {
    setPhoto(null);
    return;
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setError("Please select a JPG, PNG or WEBP image.");
    setPhoto(null);
    e.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setError("Photo must not exceed 5 MB.");
    setPhoto(null);
    e.target.value = "";
    return;
  }

  setError("");
  setPhoto(file);
}


  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (saving) return;

    if (!form.category_id) {
      setError("Please select a category.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await onSubmit({
        ...form,
        title: form.title.trim(),
        location: form.location.trim(),
        description: form.description.trim(),
        photo,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save request."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <form
        className="modal-box"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-head">
          <h2 id="modal-title">New Request</h2>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
          >
            <LuX aria-hidden="true" />
          </button>
        </div>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <label className="field">
          <span>Problem Name</span>

          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter your problem name"
            maxLength={100}
            required
            autoFocus
          />
        </label>

        <label className="field">
          <span>Location</span>

          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="Enter location"
            maxLength={200}
            required
          />
        </label>

        <label className="field">
          <span>Description</span>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={6}
            placeholder="Enter description"
          />
        </label>

        <label className="field">
          <span>Problem Evidence</span>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
          />
        </label>

        {preview && photo && (
          <AiSuggestion key={preview} preview={preview} categories={categories}
            selected={form.category_id}
            onUse={(id, template, detail) => {
              if (id !== form.category_id) generated.current.add("category_id");
              const changes: Partial<FormState> = { category_id: id };
              if (template) {
                const drafts: Record<string, [string, string]> = {
                  Electrical: ["Electrical inspection", "Check the affected electrical equipment and determine whether it needs repair."],
                  Plumbing: ["Plumbing inspection", "Check the fixture and nearby connections for leaks or drainage problems."],
                  "IT/Network": ["IT or network support", "Test the equipment and its connection to identify the source of the issue."],
                  Others: ["Campus maintenance inspection", "Identify the affected item and determine what maintenance it needs."],
                };
                const [subject, action] = drafts[template] ?? drafts.Others;
                const location = form.location.trim();
                const place = location ? " at " + location : "";
                const issue = detail || form.title.trim() || form.description.trim().split(/[.!?\n]/)[0];
                if (!form.title.trim()) {
                  const title = issue || subject + place;
                  changes.title = title.length > 60 ? title.slice(0, 59) + "…" : title;
                  generated.current.add("title");
                }
                if (!form.description.trim()) {
                  const observation = issue ? " Reported issue: " + issue.replace(/[.!?]+$/, "") + "." : "";
                  changes.description = "Please review the attached photo and arrange a maintenance visit" + place + "." +
                    observation + " " + action + " Please record the findings and let me know if a follow-up visit is needed.";
                  generated.current.add("description");
                }
              }
              setForm(prev => ({ ...prev, ...changes }));
            }}
          />
        )}

        <div className="row">
          <label className="field">
            <span>Category</span>

            <select
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              disabled={loading || categories.length === 0}
              required
            >
              {loading ? (
                <option value="">
                  Loading categories...
                </option>
              ) : categories.length === 0 ? (
                <option value="">
                  No categories available
                </option>
              ) : (
                <><option value="">Choose a category</option>{categories.map((category) => (
                  <option
                    key={category.category_id}
                    value={String(category.category_id)}
                  >
                    {categoryName(category.category_name)}
                  </option>
                ))}</>
              )}
            </select>
          </label>

          <label className="field">
            <span>Priority</span>
            <select
              name="priority_id"
              value={form.priority_id}
              onChange={handleChange}
              required
            >
              <option value="1">Low</option>
              <option value="2">Medium</option>
              <option value="3">High</option>
            </select>
          </label>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn-primary"
            disabled={
              saving ||
              loading ||
              categories.length === 0
            }
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default NewRequestModal;



