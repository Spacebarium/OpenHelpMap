import { useProfile } from "../../hooks/useProfile";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Edit2, ChevronRight, User, Bell, Shield, Globe, LogOut } from "lucide-react";
import styles from "./Profile.module.css";


export default function ProfilePage() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const { profile, loading, error } = useProfile();

    const handleSignOut = async () => {
        await signOut();
        navigate("/login");
    };

    if (loading) return <div>Loading profile...</div>;
    if (!user) return <div>No user logged in.</div>;

    return (
        <div className={styles.profileWrapper}>
                    {/* Avatar Section */}
                <div className={styles.avatarSection}>
                    <div className={styles.avatarContainer}>
                    <div className={styles.placeholderAvatar}>
                        <User size={60} color="#fff" />
                    </div>
                    <button className={styles.editIconBtn}>
                        <Edit2 size={14} color="#fff" />
                    </button>
                    </div>
                    <h1 className={styles.userName}>
                        {profile?.full_name || "New User"}
                    </h1>
                </div>

                {error && <div style={{ color: "red" }}>Error: {error}</div>}

                {/* Action Buttons & Settings */}
                <div className={styles.menuContainer}>
                    {/* Edit Profile */}
                    <button 
                        className={styles.editProfileBtn}
                        onClick={() => navigate("/edit-profile")}
                    >
                    <div className={styles.btnLeft}>
                        <div className={styles.iconBox}>
                        <User size={20} color="#317773" />
                        </div>
                        <span>Edit Profile</span>
                    </div>
                    <ChevronRight size={20} />
                    </button>

                <h3 className={styles.sectionTitle}>Settings</h3>

                    <div className={styles.settingsGroup}>
                        {/* Notification */}
                        <button className={styles.menuItem}>
                            <div className={styles.btnLeft}>
                                    <div className={styles.iconBox}>
                                        <Bell size={20} color="#317773" />
                                    </div>
                                <span>Notifications</span>
                            </div>
                            <ChevronRight size={20} />
                        </button>

                        <button className={styles.menuItem}>
                            <div className={styles.btnLeft}>
                                <div className={styles.iconBox}>
                                    <Shield size={20} color="#317773" />
                                </div>
                                <span>Privacy & Security</span>
                            </div>
                            <ChevronRight size={20} />
                        </button>

                        <button className={styles.menuItem}>
                            <div className={styles.btnLeft}>
                                <div className={styles.iconBox}>
                                    <Globe size={20} color="#317773" />
                                </div>
                                <span>Language</span>
                            </div>
                            <ChevronRight size={20} />
                        </button>
                    </div>

                <hr/>
                    <button className={styles.logoutBtn} onClick={handleSignOut}>
                        <LogOut size={24} color="#000" className={styles.logoutIcon} />
                        <span className={styles.logoutText}>Log Out</span>
                    </button>
                {/* Raw JSON Dump for debugging */}
            </div>
        </div>
    );
}
