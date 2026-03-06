import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabase";
import styles from "./Register.module.css";

export default function Login() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // 1. Authenticate with Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
            email: formData.email,
            password: formData.password,
        });
        

        if (error) {
            // Supabase errors are usually clear (e.g. "Invalid login credentials")
            setError(error.message);
            setLoading(false);
        } else {
            // 2. Success! Redirect to Map
            navigate("/");
        }
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Welcome Back</h1>
            <p className={styles.subtitle}>Log in to continue helping.</p>

            {/* Error Alert */}
            {error && (
                <div className={styles.errorAlert}>
                    {error === "Invalid login credentials" ? "Incorrect email or password." : error}
                </div>
            )}

            <form onSubmit={handleLogin} className={styles.form}>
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
                    <div className={styles.labelRow}>
                        <label htmlFor="password">Password</label>
                        {/* Optional: Add this route later if you have time */}
                        {/* <Link to="/forgot-password" className={styles.forgotLink}>Forgot?</Link> */}
                    </div>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        required
                        placeholder="••••••"
                        value={formData.password}
                        onChange={handleChange}
                    />
                </div>

                <button type="submit" className={styles.submitButton} disabled={loading}>
                    {loading ? "Logging in..." : "Log In"}
                </button>
            </form>

            <div className={styles.footer}>
                Don't have an account? <Link to="/register">Sign up</Link>
            </div>
        </div>
    );
}
