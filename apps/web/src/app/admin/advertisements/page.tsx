"use client";

import {
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  getAdminAdvertisementsSnapshot,
  getAdvertisementsServerSnapshot,
  isValidDestination,
  readImageFile,
  saveAdvertisement,
  deleteAdvertisement,
  subscribeAdminAdvertisements,
  type Advertisement,
  type AdvertisementInput,
} from "../../../services/advertisements";

const EMPTY_FORM: AdvertisementInput = {
  title: "",
  description: "",
  imageUrl: "",
  destinationUrl: "",
  active: true,
  startDate: "",
  expiryDate: "",
  displayOrder: 0,
  logoUrl: "",
  promoText: "",
};

type Errors = Partial<Record<keyof AdvertisementInput | "form", string>>;

export default function AdminAdvertisementsPage() {
  useSyncExternalStore(
    subscribeAdminAdvertisements,
    getAdminAdvertisementsSnapshot,
    getAdvertisementsServerSnapshot,
  );
  const ads = getAdminAdvertisementsSnapshot();
  const [form, setForm] = useState<AdvertisementInput>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");

  function setField<K extends keyof AdvertisementInput>(
    key: K,
    value: AdvertisementInput[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function onImageChange(file: File | undefined, key: "imageUrl" | "logoUrl") {
    if (!file) return;
    try {
      const dataUrl = await readImageFile(file);
      setField(key, dataUrl);
    } catch (error) {
      setErrors((current) => ({
        ...current,
        [key]: error instanceof Error ? error.message : "Could not read image.",
      }));
    }
  }

  function validate(): Errors {
    const next: Errors = {};
    if (!form.title.trim()) next.title = "Title is required.";
    if (!form.imageUrl) next.imageUrl = "An image is required.";
    if (!form.destinationUrl.trim()) {
      next.destinationUrl = "Destination URL is required.";
    } else if (!isValidDestination(form.destinationUrl)) {
      next.destinationUrl = "Enter a valid URL or a path starting with /.";
    }
    if (!form.startDate) next.startDate = "Start date is required.";
    if (!form.expiryDate) next.expiryDate = "Expiry date is required.";
    if (form.startDate && form.expiryDate && form.expiryDate < form.startDate) {
      next.expiryDate = "Expiry date must be on or after the start date.";
    }
    if (!Number.isInteger(form.displayOrder) || form.displayOrder < 0) {
      next.displayOrder = "Display order must be a whole number of 0 or more.";
    }
    return next;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await saveAdvertisement(
        {
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
          destinationUrl: form.destinationUrl.trim(),
          promoText: form.promoText.trim(),
        },
        editingId ?? undefined,
      );
      setMessage(editingId ? "Advertisement updated." : "Advertisement added.");
      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (error) {
      setErrors({
        form: error instanceof Error ? error.message : "Could not save advertisement.",
      });
    }
  }

  function startEdit(ad: Advertisement) {
    setEditingId(ad.id);
    setForm({
      title: ad.title,
      description: ad.description,
      imageUrl: ad.imageUrl,
      destinationUrl: ad.destinationUrl,
      active: ad.active,
      startDate: ad.startDate,
      expiryDate: ad.expiryDate,
      displayOrder: ad.displayOrder,
      logoUrl: ad.logoUrl,
      promoText: ad.promoText,
    });
    setErrors({});
    setMessage("");
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
  }

  return (
    <div className="sb-container w-full py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-navy sm:text-3xl">
            Advertisement management
          </h1>
          <p className="mt-2 text-sm text-muted">
            Add, edit, and schedule the banners shown on the home page.
          </p>
        </div>
        <Link href="/" className="sb-button sb-button-primary">
          View home page
        </Link>
      </div>

      <p className="mt-4 rounded-input bg-card p-3 text-xs text-muted">
        Ads are saved through the API and shared with the website and mobile
        app. No sample advertisements are included.
      </p>

      <section className="sb-card mt-6">
        <h2 className="text-lg font-bold text-brand-navy">
          {editingId ? "Edit advertisement" : "Add advertisement"}
        </h2>
        <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={onSubmit} noValidate>
          <Field label="Title" error={errors.title}>
            <input
              className="sb-input"
              value={form.title}
              onChange={(event) => setField("title", event.target.value)}
              aria-label="Title"
            />
          </Field>

          <Field label="Display order" error={errors.displayOrder}>
            <input
              className="sb-input"
              type="number"
              min={0}
              value={form.displayOrder}
              onChange={(event) =>
                setField("displayOrder", Number(event.target.value))
              }
              aria-label="Display order"
            />
          </Field>

          <Field label="Description" error={errors.description}>
            <input
              className="sb-input"
              value={form.description}
              onChange={(event) => setField("description", event.target.value)}
              aria-label="Description"
            />
          </Field>

          <Field label="Promotional text" error={errors.promoText}>
            <input
              className="sb-input"
              value={form.promoText}
              onChange={(event) => setField("promoText", event.target.value)}
              aria-label="Promotional text"
            />
          </Field>

          <Field
            label={editingId ? "Replace banner image" : "Banner image"}
            error={errors.imageUrl}
          >
            <input
              className="sb-input"
              type="file"
              accept="image/*"
              aria-label="Banner image"
              onChange={(event) => onImageChange(event.target.files?.[0], "imageUrl")}
            />
            {form.imageUrl ? (
              <img
                src={form.imageUrl}
                alt="Banner preview"
                className="mt-2 h-20 w-full rounded-input object-cover"
              />
            ) : null}
          </Field>

          <Field label="Organization logo (optional)" error={errors.logoUrl}>
            <input
              className="sb-input"
              type="file"
              accept="image/*"
              aria-label="Organization logo"
              onChange={(event) => onImageChange(event.target.files?.[0], "logoUrl")}
            />
            {form.logoUrl ? (
              <img
                src={form.logoUrl}
                alt="Logo preview"
                className="mt-2 h-12 w-auto object-contain"
              />
            ) : null}
          </Field>

          <Field label="Destination URL" error={errors.destinationUrl}>
            <input
              className="sb-input"
              value={form.destinationUrl}
              placeholder="https://... or /advertisement/id"
              onChange={(event) => setField("destinationUrl", event.target.value)}
              aria-label="Destination URL"
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Start date" error={errors.startDate}>
              <input
                className="sb-input"
                type="date"
                value={form.startDate}
                onChange={(event) => setField("startDate", event.target.value)}
                aria-label="Start date"
              />
            </Field>
            <Field label="Expiry date" error={errors.expiryDate}>
              <input
                className="sb-input"
                type="date"
                value={form.expiryDate}
                onChange={(event) => setField("expiryDate", event.target.value)}
                aria-label="Expiry date"
              />
            </Field>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink sm:col-span-2">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => setField("active", event.target.checked)}
            />
            Active
          </label>

          {errors.form ? (
            <p className="text-sm text-red-700 sm:col-span-2">{errors.form}</p>
          ) : null}
          {message ? (
            <p className="text-sm font-medium text-brand-green sm:col-span-2">{message}</p>
          ) : null}

          <div className="flex gap-3 sm:col-span-2">
            <button type="submit" className="sb-button sb-button-primary">
              {editingId ? "Save changes" : "Add advertisement"}
            </button>
            {editingId ? (
              <button type="button" className="sb-button" onClick={cancelEdit}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="sb-card mt-6">
        <h2 className="text-lg font-bold text-brand-navy">Saved advertisements</h2>
        {ads.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            No advertisements yet. Add one using the form above.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {ads.map((ad) => (
              <li key={ad.id} className="rounded-input border border-slate-200 p-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-brand-navy">{ad.title}</p>
                    <p className="mt-1 text-xs text-muted">
                      Order {ad.displayOrder} · {ad.startDate} to {ad.expiryDate} ·{" "}
                      {ad.active ? "Active" : "Inactive"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="sb-button"
                      onClick={() => startEdit(ad)}
                      aria-label={`Edit ${ad.title}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="sb-button"
                      onClick={async () => {
                        try {
                          await deleteAdvertisement(ad.id);
                          if (editingId === ad.id) cancelEdit();
                          setMessage("Advertisement deleted.");
                        } catch (error) {
                          setErrors({
                            form:
                              error instanceof Error
                                ? error.message
                                : "Could not delete advertisement.",
                          });
                        }
                      }}
                      aria-label={`Delete ${ad.title}`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-red-700">{error}</span> : null}
    </label>
  );
}
