import styles from "./editprofile.module.css";
import { useEffect, useState } from "react";
import { supabase } from "../../services/supabase";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Edit2, User,ChevronLeft} from "lucide-react";

export default function EditProfile() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");

    useEffect(() => {
        async function loadProfile() {
            if (!user) return;
            const { data } = await supabase
                .from("profiles")
                .select("full_name, phone_number")
                .eq("id", user.id)
                .single();

            if (data) {
                setFullName(data.full_name || "");
                setPhone(data.phone_number || "");
            }
        }
        loadProfile();
    }, [user]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setLoading(true);

        const { error } = await supabase
            .from("profiles")
            .update({
                full_name: fullName,
                phone_number: phone,
                updated_at: new Date(),
            })
            .eq("id", user.id);

        setLoading(false);
        if (!error) navigate("/profile");
    };

    return (
        <div className={styles.editWrapper}>
            <div className={styles.header}>
                <button onClick={() => navigate(-1)} className={styles.backBtn}>
                    <ChevronLeft size={24} />
                </button>
                
                <h2 className={styles.headerTitle}>Edit Profile</h2>
            </div>

            <div className={styles.avatarContainer}>
                <div className={styles.avatarCircle}>
                    <div className={styles.placeholderAvatar}>
                        <User size={60} color="#fff" />
                    </div>
                    <button className={styles.editBtn}>
                        <Edit2 size={16} color="#fff" />
                    </button>
                </div>
            </div>

            <form onSubmit={handleUpdate} className={styles.form}>
                {/* NEW: Auth ID Field (Read Only) */}
                <div className={styles.inputGroup}>
                    <label>Auth ID</label>
                    <input 
                        type="text" 
                        value={user?.id || ""} 
                        readOnly 
                        disabled 
                        className={styles.disabledInput} 
                    />
                    <small>User ID is unique and permanent</small>
                </div>

                <div className={styles.inputGroup}>
                    <label>Full Name</label>
                    <input 
                        type="text" 
                        value={fullName} 
                        onChange={(e) => setFullName(e.target.value)} 
                        placeholder="Your full name"
                    />
                </div>

                <div className={styles.inputGroup}>
                    <label>Phone Number</label>
                    <input 
                        type="text" 
                        value={phone} 
                        onChange={(e) => setPhone(e.target.value)} 
                        placeholder="+60..."
                    />
                </div>

                <div className={styles.inputGroup}>
                    <label>Email</label>
                    <input 
                        type="email" 
                        value={user?.email || ""} 
                        disabled 
                        className={styles.disabledInput} 
                    />
                    <small>Email cannot be changed</small>
                </div>

                <button type="submit" className={styles.saveBtn} disabled={loading}>
                    {loading ? "Saving..." : "Save Changes"}
                </button>
            </form>
        </div>
    );
}