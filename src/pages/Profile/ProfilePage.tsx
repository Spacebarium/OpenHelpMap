import { useEffect, useState } from "react";
import { supabase } from "../../services/supabase";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Edit2, ChevronRight, User, Bell, Shield, Globe, LogOut } from "lucide-react";
import styles from "./Profile.module.css";

interface ProfileData {
    id: string;
    full_name: string | null;
    phone_number: string | null;
    email: string | null;
}

export default function Profile() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function getProfile() {
            if (!user) return;

            setLoading(true);
            setError(null);

            // 1. Fetch Profile Data (from 'public.profiles')
            const { data, error } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single();

            if (error) {
                console.error("Error fetching profile:", error);
                setError(error.message);
            } else {
                // 2. Combine with Auth Data (Email is in auth.users, not always in profiles)
                setProfile({
                    ...data,
                    email: user.email || null,
                });
            }
            setLoading(false);
        }

        getProfile();
    }, [user]);

    const handleSignOut = async () => {
        await signOut();
        navigate("/login");
    };

    if (loading) return <div>Loading profile...</div>;
    if (!user) return <div>No user logged in.</div>;

    return (
        <div className={styles.profileWrapper}>
                <div className={styles.header}>
                    <h2 className={styles.headerTitle}>Profile</h2>
                </div>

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
                    <h1 className={styles.userName}>Tester00</h1>
                </div>

                {error && <div style={{ color: "red" }}>Error: {error}</div>}

                {/* Action Buttons & Settings */}
                <div className={styles.menuContainer}>
                    {/* Edit Profile */}
                    <button className={styles.editProfileBtn}>
                    <div className={styles.btnLeft}>
                        <div className={styles.iconBox}>
                        <User size={20} color="#317773" />
                        </div>
                        <span>Edit Profile</span>
                    </div>
                    <ChevronRight size={20} />
                    </button>

                <h3 className={styles.sectionTitle}>Settings</h3>

                {/* May be , Put in the edit-profile section */}
                {/* {profile ? (
                    <ul>
                        <li>
                            <strong>Auth ID:</strong> {user.id}
                        </li>
                        <li>
                            <strong>Email (Auth):</strong> {user.email}
                        </li>
                        <li>
                            <strong>Full Name (DB):</strong> {profile.full_name}
                        </li>
                        <li>
                            <strong>Phone (DB):</strong> {profile.phone_number}
                        </li>
                    </ul>
                ) : (
                    <p>No profile data found in database.</p>
                )} */}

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
                <pre>{JSON.stringify(profile, null, 2)}</pre>
            </div>
        </div>
    );
}
