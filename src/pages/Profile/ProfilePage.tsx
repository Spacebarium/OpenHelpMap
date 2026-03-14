import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Edit2, User, Bell, Shield, Globe, LogOut, ChevronRight } from "lucide-react";
import { getAvatarUrl } from "@/utils/avatars";
import styles from "./ProfilePage.module.css";

export default function ProfilePage() {
    const { user, signOut } = useAuth();
    const { profile, loading, error } = useProfile();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate("/login");
    };

    if (loading) return <p className={styles.state}>Loading...</p>;
    if (error) return <p className={styles.state}>Error: {error}</p>;

    return (
        <div className={styles.page}>
            {/* Hero */}
            <div className={styles.hero}>
                <div className={styles.avatarRing}>
                    <div className={styles.avatar}>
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
                    </div>
                    <button
                        className={styles.avatarEdit}
                        onClick={() => navigate("/edit-profile")}
                        aria-label="Edit avatar"
                    >
                        <Edit2 size={12} color="#fff" />
                    </button>
                </div>
                <h1 className={styles.name}>{profile?.full_name ?? "New User"}</h1>
                <p className={styles.email}>{user?.email}</p>
            </div>

            {/* Menu */}
            <div className={styles.section}>
                <button className={styles.menuItem} onClick={() => navigate("/edit-profile")}>
                    <div className={styles.menuIcon} data-color="blue">
                        <User size={18} />
                    </div>
                    <span className={styles.menuLabel}>Edit Profile</span>
                    <ChevronRight size={16} className={styles.chevron} />
                </button>
            </div>

            <div className={styles.section}>
                <p className={styles.sectionTitle}>Settings</p>
                <button className={styles.menuItem} disabled>
                    <div className={styles.menuIcon} data-color="purple">
                        <Bell size={18} />
                    </div>
                    <span className={styles.menuLabel}>Notifications</span>
                    <ChevronRight size={16} className={styles.chevron} />
                </button>
                <button className={styles.menuItem} disabled>
                    <div className={styles.menuIcon} data-color="green">
                        <Shield size={18} />
                    </div>
                    <span className={styles.menuLabel}>Privacy & Security</span>
                    <ChevronRight size={16} className={styles.chevron} />
                </button>
                <button className={styles.menuItem} disabled>
                    <div className={styles.menuIcon} data-color="orange">
                        <Globe size={18} />
                    </div>
                    <span className={styles.menuLabel}>Language</span>
                    <ChevronRight size={16} className={styles.chevron} />
                </button>
            </div>

            <div className={styles.section}>
                <button className={styles.menuItem} onClick={handleSignOut}>
                    <div className={styles.menuIcon} data-color="red">
                        <LogOut size={18} />
                    </div>
                    <span className={styles.menuLabel} data-danger>
                        Log Out
                    </span>
                </button>
            </div>
        </div>
    );
}
