import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { addUser } from "../features/users/userSlice";
import toast from "react-hot-toast";
import { API_BASE_URL } from "../config/api";
const MAX_SKILLS = 10;
const MAX_ABOUT = 300;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const GENDERS = ["male", "female", "other"];

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 " +
  "outline-none transition focus:border-[#FD267A] focus:ring-4 focus:ring-[#FD267A]/15";

const Card = ({ title, description, children }) => (
  <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl shadow-pink-900/5 sm:p-8">
    <h2 className="text-lg font-bold text-gray-900">{title}</h2>
    {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
    <div className="mt-6">{children}</div>
  </section>
);

const Field = ({ id, label, hint, children }) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-gray-700">
      {label}
    </label>
    {children}
    {hint}
  </div>
);

const EditProfile = () => {
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    age: user?.age ?? "",
    gender: user?.gender || "other",
    about: user?.about || "",
    skills: user?.skills || [],
    profilePicture: user?.profilePicture || "",
    bannerImage: user?.bannerImage || "",
  });
  const [skillInput, setSkillInput] = useState("");
  const [imgFailed, setImgFailed] = useState(false);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [imageUploading, setImageUploading] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [photos, setPhotos] = useState(user?.photos || []);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const galleryInputRef = useRef(null);

  useEffect(() => {
    const previews = galleryFiles.map((file) => URL.createObjectURL(file));
    setGalleryPreviews(previews);
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview));
  }, [galleryFiles]);

  if (!user) return <Navigate to="/login" replace />;

  const initials =
    `${formData.firstName?.[0] || ""}${formData.lastName?.[0] || ""}`.toUpperCase() || "?";
  const showPhoto = formData.profilePicture && !imgFailed;
  const showBanner = formData.bannerImage && !bannerImgFailed;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "profilePicture") setImgFailed(false);
    if (name === "bannerImage") setBannerImgFailed(false);
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleImageUpload = async (event, imageType) => {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (!image) return;
    if (image.size > MAX_IMAGE_SIZE) {
      setError(`${image.name} is larger than 5 MB. Choose a smaller image.`);
      return;
    }
    const body = new FormData();
    body.append("image", image);
    body.append("imageType", imageType);
    setImageUploading(imageType);
    setError(null);
    try {
      const response = await axios.post(`${API_BASE_URL}/profile/upload-image`, body, {
        withCredentials: true,
      });
      const updatedImages =
        response.data?.data ?? response.data?.user ?? response.data ?? {};
      const imageUrl = updatedImages[imageType];
      if (!imageUrl) throw new Error("Upload response did not include the image URL");
      setFormData((prev) => ({ ...prev, [imageType]: imageUrl }));
      setImgFailed(false);
      setBannerImgFailed(false);
      dispatch(addUser({ ...user, ...updatedImages }));
      toast.success(imageType === "profilePicture" ? "Profile picture uploaded" : "Banner uploaded");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Image upload failed. Please try again.");
    } finally {
      setImageUploading(null);
    }
  };

  const handleGalleryUpload = async () => {
    const currentPhotos = photos.length;
    if (!galleryFiles.length) return;
    if (currentPhotos + galleryFiles.length > 5) {
      setError(`You can add ${Math.max(0, 5 - currentPhotos)} more photo(s). The gallery limit is 5.`);
      return;
    }
    const body = new FormData();
    galleryFiles.forEach((file) => body.append("images", file));
    setGalleryUploading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_BASE_URL}/profile/photos`, body, {
        withCredentials: true,
      });
      const uploadedPhotos =
        response.data?.data?.photos ?? response.data?.photos ?? [];
      setPhotos(uploadedPhotos);
      dispatch(addUser({ ...user, photos: uploadedPhotos }));
      setGalleryFiles([]);
      toast.success("Gallery photos uploaded");
    } catch (err) {
      setError(err.response?.data?.message || "Gallery upload failed. Please try again.");
    } finally {
      setGalleryUploading(false);
    }
  };

  const handleGallerySelection = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = "";
    const validFiles = selectedFiles.filter((file) => file.size <= MAX_IMAGE_SIZE);
    const oversizedCount = selectedFiles.length - validFiles.length;
    const slotsLeft = Math.max(0, 5 - photos.length - galleryFiles.length);
    if (oversizedCount > 0) {
      setError(
        `${oversizedCount} image${oversizedCount === 1 ? " is" : "s are"} larger than 5 MB and ${oversizedCount === 1 ? "was" : "were"} skipped.`
      );
    } else if (validFiles.length > slotsLeft) {
      setError(`You can add up to ${slotsLeft} more photo(s). The gallery limit is 5.`);
    } else {
      setError(null);
    }
    setGalleryFiles((previous) => [...previous, ...validFiles.slice(0, slotsLeft)]);
  };

  const addSkill = () => {
    const skill = skillInput.trim().toLowerCase();
    if (!skill || formData.skills.includes(skill)) {
      setSkillInput("");
      return;
    }
    if (formData.skills.length >= MAX_SKILLS) {
      setError(`You can add up to ${MAX_SKILLS} skills.`);
      return;
    }
    setFormData((prev) => ({ ...prev, skills: [...prev.skills, skill] }));
    setSkillInput("");
  };

  const removeSkill = (skillToRemove) =>
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);

    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      gender: formData.gender,
      about: formData.about.trim(),
      skills: formData.skills,
    };
    if (formData.age !== "") payload.age = Number(formData.age);

    try {
      const res = await axios.patch(`${API_BASE_URL}/profile/update`, payload, {
        withCredentials: true,
      });
      const updated = res.data?.data ?? res.data?.user ?? res.data;
      const updatedUser =
        updated && typeof updated === "object" && !Array.isArray(updated) ? updated : {};
      dispatch(addUser({ ...user, ...payload, ...updatedUser }));
      toast.success("Profile updated successfully");
      navigate("/profile");
    } catch (err) {
      const data = err.response?.data;
      setError(
        (typeof data === "string" ? data : data?.message || data?.error) ||
          "Couldn't save your changes. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[#fff9fb] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <header className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FD267A]">
              Your developer identity
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900">
              Edit profile
            </h1>
          </div>
          <Link
            to="/profile"
            className="text-sm font-semibold text-gray-500 transition hover:text-[#FD267A]"
          >
            ← Back to profile
          </Link>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Images */}
          <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl shadow-pink-900/5">
            {/* Cover (clipped so decorative circles never overlap other content) */}
            <div className="relative h-36 overflow-hidden bg-gradient-to-br from-[#FD267A] via-[#f65d89] to-[#FF8A56] sm:h-44">
              {showBanner && (
                <img
                  src={formData.bannerImage}
                  alt=""
                  onError={() => setBannerImgFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <div className="absolute -left-12 -top-20 h-56 w-56 rounded-full border border-white/20" />
              <div className="absolute -bottom-28 -right-10 h-64 w-64 rounded-full border border-white/20" />
            </div>

            <div className="px-6 pb-8 sm:px-8">
              {/* Avatar: relative + z-10 so the cover can't paint over it */}
              <div className="relative z-10 -mt-12 w-fit rounded-full bg-gradient-to-br from-[#FD267A] to-[#FF6036] p-1 shadow-xl shadow-pink-500/20 sm:-mt-14">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-white text-3xl font-extrabold text-[#FD267A] sm:h-28 sm:w-28">
                  {showPhoto ? (
                    <img
                      src={formData.profilePicture}
                      alt=""
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field id="profilePicture" label="Profile picture" hint={<p className="mt-1.5 text-xs text-gray-500">{imgFailed ? "Current image could not be loaded. Choose another image." : "Choose an image file to update your profile picture."}</p>}>
                  <input id="profilePicture" type="file" accept="image/*" onChange={(event) => handleImageUpload(event, "profilePicture")} disabled={Boolean(imageUploading)} className="sr-only" />
                  <label htmlFor="profilePicture" className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-pink-200 bg-pink-50/60 px-4 py-3 text-sm font-bold text-[#c43669] transition hover:border-[#FD267A] hover:bg-pink-50 focus-within:ring-4 focus-within:ring-[#FD267A]/15 ${imageUploading ? "pointer-events-none opacity-60" : ""}`}>
                    <span aria-hidden="true">↑</span>{imageUploading === "profilePicture" ? "Uploading…" : "Choose profile picture"}
                  </label>
                  {imageUploading === "profilePicture" && <p className="mt-1 text-xs text-[#FD267A]">Uploading profile picture…</p>}
                </Field>
                <Field id="bannerImage" label="Banner image" hint={<p className="mt-1.5 text-xs text-gray-500">{bannerImgFailed ? "Current banner could not be loaded. Choose another image." : "Choose an image file to update your banner."}</p>}>
                  <input id="bannerImage" type="file" accept="image/*" onChange={(event) => handleImageUpload(event, "bannerImage")} disabled={Boolean(imageUploading)} className="sr-only" />
                  <label htmlFor="bannerImage" className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-pink-200 bg-pink-50/60 px-4 py-3 text-sm font-bold text-[#c43669] transition hover:border-[#FD267A] hover:bg-pink-50 focus-within:ring-4 focus-within:ring-[#FD267A]/15 ${imageUploading ? "pointer-events-none opacity-60" : ""}`}>
                    <span aria-hidden="true">↑</span>{imageUploading === "bannerImage" ? "Uploading…" : "Choose banner image"}
                  </label>
                  {imageUploading === "bannerImage" && <p className="mt-1 text-xs text-[#FD267A]">Uploading banner…</p>}
                </Field>
              </div>
            </div>
          </section>

          <Card title="Photo gallery" description={`Add up to 5 photos for other developers to see. ${photos.length}/5 uploaded.`}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {Array.from({ length: 5 }, (_, index) => {
                const photo = photos[index];
                const pendingIndex = index - photos.length;
                const preview = !photo && pendingIndex >= 0 ? galleryPreviews[pendingIndex] : null;
                return (
                  <div key={`gallery-slot-${index}`} className="group relative aspect-[4/5] overflow-hidden rounded-2xl">
                    {photo || preview ? (
                      <>
                        <img src={photo ? (photo.url || photo) : preview} alt={`Gallery photo ${index + 1}`} className="h-full w-full object-cover" />
                        {!photo && <span className="absolute inset-x-0 bottom-0 bg-black/55 px-2 py-1.5 text-center text-xs font-semibold text-white">Ready to upload</span>}
                        {!photo && <button type="button" onClick={() => setGalleryFiles((previous) => previous.filter((_, fileIndex) => fileIndex !== pendingIndex))} aria-label={`Remove selected photo ${index + 1}`} className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-lg text-white hover:bg-black/80">×</button>}
                      </>
                    ) : (
                      <button type="button" onClick={() => galleryInputRef.current?.click()} disabled={photos.length + galleryFiles.length >= 5 || galleryUploading} className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400 transition hover:border-[#FD267A] hover:bg-pink-50 hover:text-[#FD267A] disabled:cursor-not-allowed disabled:opacity-50">
                        <span className="text-3xl leading-none">+</span><span className="text-xs font-semibold">Add photo</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <input ref={galleryInputRef} type="file" accept="image/*" multiple disabled={photos.length + galleryFiles.length >= 5 || galleryUploading} onChange={handleGallerySelection} className="sr-only" />
            {galleryFiles.length > 0 && <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><span className="text-sm text-gray-600">{galleryFiles.length} photo(s) ready</span><button type="button" onClick={handleGalleryUpload} disabled={galleryUploading} className="rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-pink-500/20 disabled:opacity-60">{galleryUploading ? "Uploading…" : "Upload photos"}</button></div>}
          </Card>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="mt-px h-5 w-5 shrink-0" aria-hidden="true">
                <path d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9 6h2v5H9V6zm0 6h2v2H9v-2z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Personal info */}
          <Card title="Personal information" description="This is how you appear to other developers.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="firstName" label="First name">
                <input id="firstName" type="text" name="firstName" value={formData.firstName}
                  onChange={handleChange} required placeholder="First name" className={inputClass} />
              </Field>
              <Field id="lastName" label="Last name">
                <input id="lastName" type="text" name="lastName" value={formData.lastName}
                  onChange={handleChange} required placeholder="Last name" className={inputClass} />
              </Field>
              <Field id="age" label="Age">
                <input id="age" type="number" name="age" min="18" max="100" value={formData.age}
                  onChange={handleChange} placeholder="Your age" className={inputClass} />
              </Field>

              <fieldset>
                <legend className="mb-1.5 block text-sm font-semibold text-gray-700">Gender</legend>
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-gray-100 p-1">
                  {GENDERS.map((g) => (
                    <label key={g} className="cursor-pointer">
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={formData.gender === g}
                        onChange={handleChange}
                        className="peer sr-only"
                      />
                      <span className="block rounded-lg px-3 py-2 text-center text-sm font-semibold capitalize text-gray-500 transition peer-checked:bg-white peer-checked:text-[#FD267A] peer-checked:shadow peer-focus-visible:ring-4 peer-focus-visible:ring-[#FD267A]/15">
                        {g}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          </Card>

          {/* About */}
          <Card title="About you" description="Tell other developers what you build and who you want to meet.">
            <textarea
              id="about"
              name="about"
              value={formData.about}
              onChange={handleChange}
              rows={4}
              maxLength={MAX_ABOUT}
              placeholder="Full-stack developer looking to collaborate..."
              aria-label="About you"
              className={`${inputClass} resize-none`}
            />
            <p className="mt-1 text-right text-xs text-gray-400">
              {formData.about.length}/{MAX_ABOUT}
            </p>
          </Card>

          {/* Skills */}
          <Card title="Skills" description="Add the technologies you work with.">
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="e.g. React, then press Enter"
                aria-label="Add a skill"
                className={`${inputClass} min-w-0 flex-1`}
              />
              <button
                type="button"
                onClick={addSkill}
                className="rounded-xl bg-pink-50 px-5 py-3 text-sm font-bold text-[#FD267A] transition hover:bg-pink-100 focus:outline-none focus:ring-4 focus:ring-pink-100"
              >
                Add
              </button>
            </div>

            <div className="mt-4 flex min-h-8 flex-wrap gap-2">
              {formData.skills.length === 0 && (
                <p className="text-sm text-gray-400">No skills yet. Add a few so others can find you.</p>
              )}
              {formData.skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-1.5 rounded-full border border-pink-100 bg-pink-50/70 py-1.5 pl-3.5 pr-2 text-xs font-semibold capitalize text-[#b83265]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="flex h-5 w-5 items-center justify-center rounded-full text-base leading-none hover:bg-pink-100 hover:text-red-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-400">
              {formData.skills.length}/{MAX_SKILLS} skills
            </p>
          </Card>

          {/* Sticky action bar */}
          <div className="sticky bottom-4 z-20 flex flex-col-reverse gap-3 rounded-2xl border border-gray-100 bg-white/90 p-3 shadow-xl shadow-pink-900/10 backdrop-blur sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              disabled={saving || Boolean(imageUploading)}
              className="rounded-full border border-gray-200 px-7 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-100 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || Boolean(imageUploading)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] px-8 py-3 text-sm font-bold text-white shadow-lg shadow-pink-500/30 transition-all hover:-translate-y-0.5 hover:brightness-105 hover:shadow-xl hover:shadow-pink-500/40 focus:outline-none focus:ring-4 focus:ring-pink-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                    <path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                  </svg>
                  Saving...
                </>
              ) : (
                "Save changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default EditProfile;
