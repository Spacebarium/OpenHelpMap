import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabase";
import styles from "./Auth.module.css"; // Shared styles (code below)

export default function Register() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        fullName: "",
        phone: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // 1. Sign up with Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: formData.email,
            password: formData.password,
        });

        if (authError) {
            setError(authError.message);
            setLoading(false);
            return;
        }

        if (authData.user) {
            // 2. Create the User Profile in your 'profiles' table
            //    (Supabase Auth handles the login, but we need to store the extra data)
            const { error: profileError } = await supabase.from("profiles").insert([
                {
                    id: authData.user.id, // Links to Auth User
                    full_name: formData.fullName,
                    phone_number: formData.phone,
                },
            ]);

            if (profileError) {
                setError("Account created, but profile failed: " + profileError.message);
            } else {
                // Success! Redirect to Map
                navigate("/");
            }
        }
        setLoading(false);
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Join OpenHelpMap</h1>
            <p className={styles.subtitle}>Connect with help in your area.</p>

            {error && <div className={styles.errorAlert}>{error}</div>}

            <form onSubmit={handleRegister} className={styles.form}>
                {/* Full Name */}
                <div className={styles.inputGroup}>
                    <label htmlFor="fullName">Full Name</label>
                    <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        required
                        placeholder="John Doe"
                        value={formData.fullName}
                        onChange={handleChange}
                    />
                </div>

                {/* Phone */}
                <div className={styles.inputGroup}>
                    <label htmlFor="phone">Phone Number</label>
                    <input
                        type="tel"
                        id="phone"
                        name="phone"
                        required
                        placeholder="+60 12-345 6789"
                        value={formData.phone}
                        onChange={handleChange}
                    />
                </div>

                {/* Email */}
                <div className={styles.inputGroup}>
                    <label htmlFor="email">Email Address</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        placeholder="name@example.com"
                        value={formData.email}
                        onChange={handleChange}
                    />
                </div>

                {/* Password */}
                <div className={styles.inputGroup}>
                    <label htmlFor="password">Password</label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        required
                        minLength={6}
                        placeholder="••••••"
                        value={formData.password}
                        onChange={handleChange}
                    />
                </div>

                <button type="submit" className={styles.submitButton} disabled={loading}>
                    {loading ? "Creating Account..." : "Sign Up"}
                </button>
            </form>

            <div className={styles.footer}>
                Already have an account? <Link to="/login">Log in</Link>
            </div>
        </div>
    );
}
