import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { LuX } from "react-icons/lu";
import {
  CATEGORIES,
  DEPARTMENTS,
  PRIORITIES,
  ROLES,
} from "../constants/requestOptions";
import type { NewRequestInput } from "../types/request";
import "./NewRequestModal.css";

type NewRequestModalProps = {
  onClose: () => void;
  onSubmit: (input: NewRequestInput) => void;
};

type FormState = Omit<NewRequestInput, "photo">;

const emptyForm: FormState = {
  title: "",
  fullName: "",
  role: ROLES[0],
  department: DEPARTMENTS[0],
  location: "",
  description: "",
  category: CATEGORIES[0],
  priority: "Medium",
};

function NewRequestModal({ onClose, onSubmit }: NewRequestModalProps) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [photo, setPhoto] = useState("");

  // Close on Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setPhoto("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit({
      ...form,
      title: form.title.trim(),
      fullName: form.fullName.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      photo,
    });
  }

  return (
    <div
      className="modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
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
            aria-label="Close"
          >
            <LuX aria-hidden="true" />
          </button>
        </div>

        <label className="field">
          <span>Problem Name</span>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter your problem name"
            required
            autoFocus
          />
        </label>

        <label className="field">
          <span>Full Name</span>
          <input
            type="text"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />
        </label>

        <div className="row">
          <label className="field">
            <span>Role</span>
            <select name="role" value={form.role} onChange={handleChange}>
              {ROLES.map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Department</span>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept}>{dept}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>Location</span>
          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="Enter location"
            required
          />
        </label>

        <label className="field">
          <span>Description</span>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            placeholder="Enter description"
          />
        </label>

        <label className="field">
          <span>Problem Evidence</span>
          <input type="file" accept="image/*" onChange={handlePhotoChange} />
        </label>
        {photo && <img className="photo-preview" src={photo} alt="Photo preview" />}

        <div className="row">
          <label className="field">
            <span>Category</span>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Priority</span>
            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority}>{priority}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}

export default NewRequestModal;