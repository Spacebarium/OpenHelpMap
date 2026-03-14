import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";
import { ChevronLeft, User, Edit2 } from "lucide-react";
import { getAvatarUrl } from "@/utils/avatars";
import Toast from "@/components/ui/Toast";
import styles from "./EditProfilePage.module.css";

export default function EditProfilePage() {
    const navigate = useNavigate();
    const { profile, loading, error, updateProfile, uploadAvatar } = useProfile();

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [avatarUploading, setAvatarUploading] = useState(false);
    const [toastError, setToastError] = useState<string | null>(null);

    useEffect(() => {
        if (profile) {
            setFullName(profile.full_name ?? "");
            setPhone(profile.phone_number ?? "");
        }
    }, [profile]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setToastError(null);

        const result = await updateProfile({
            full_name: fullName,
            phone_number: phone,
        });

        setSubmitting(false);

        if (result?.success) navigate("/profile");
        else setToastError(result?.error ?? "Failed to save changes.");
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setAvatarUploading(true);
        const result = await uploadAvatar(file);
        if (!result?.success) setToastError(result?.error ?? "Avatar upload failed.");
        setAvatarUploading(false);
    };

    if (loading) return <p className={styles.state}>Loading...</p>;
    if (error) return <p className={styles.state}>Error: {error}</p>;

    return (
        <div className={styles.page}>
            {toastError && (
                <Toast
                    type="error"
                    message={toastError}
                    duration={3000}
                    onDismiss={() => setToastError(null)}
                />
            )}
            
            {/* Header */}
            <div className={styles.header}>
                <button className={styles.backBtn} onClick={() => navigate(-1)}>
                    <ChevronLeft size={22} />
                </button>
                <h2 className={styles.headerTitle}>Edit Profile</h2>
                <div style={{ width: 36 }} />
            </div>

            {/* Avatar */}
            <div className={styles.avatarSection}>
                <div className={styles.avatarWrapper}>
                    {profile?.avatar_url ? (
                        <img
                            className={styles.avatarImg}
                            src={getAvatarUrl(profile.avatar_url) ?? ""}
                            alt="Avatar"
                        />
                    ) : (
                        <div className={styles.avatar}>
                            <User size={40} color="#fff" strokeWidth={1.5} />
                        </div>
                    )}
                    <button
                        type="button"
                        className={styles.avatarEditBtn}
                        onClick={() => fileInputRef.current?.click()}
                        disabled={avatarUploading}
                    >
                        {avatarUploading ? "..." : <Edit2 size={12} color="#fff" />}
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={handleAvatarChange}
                    />
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleUpdate} className={styles.form}>
                <div className={styles.section}>
                    <div className={styles.field}>
                        <label className={styles.label}>Full Name</label>
                        <input
                            className={styles.input}
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Your full name"
                            required
                        />
                    </div>
                    <div className={styles.field}>
                        <label className={styles.label}>Phone Number</label>
                        <input
                            className={styles.input}
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+60..."
                        />
                    </div>
                </div>

                <div className={styles.section}>
                    <div className={styles.field}>
                        <label className={styles.label}>Email</label>
                        <input
                            className={`${styles.input} ${styles.inputDisabled}`}
                            type="email"
                            value={profile?.email ?? ""}
                            disabled
                        />
                        <p className={styles.hint}>Email cannot be changed.</p>
                    </div>
                </div>

                <button className={styles.saveBtn} type="submit" disabled={submitting}>
                    {submitting ? "Saving..." : "Save Changes"}
                </button>
            </form>
        </div>
    );
}
