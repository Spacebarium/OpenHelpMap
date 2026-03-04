import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabase";
import styles from "./Register.module.css";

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
        let value = e.target.value;

        // phone number: allow only numbers and +
        if (e.target.name === "phone") {
            value = value.replace(/[^0-9+]/g, "");
            if (value.length > 15) return;
        }

        setFormData({
            ...formData,
            [e.target.name]: value,
        });
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // validation checks
        // email        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError("Please enter a valid email address.");
            setLoading(false);
            return;
        }

        // phone length
        // TODO: improve phone validation
        if (formData.phone.length < 10) {
            setError("Phone number is too short. Please include country code.");
            setLoading(false);
            return;
        }

        // password length
        // TODO: improve password validation
        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters.");
            setLoading(false);
            return;
        }

        // 1. Sign up with Supabase Auth + Metadata
        const { data, error: authError } = await supabase.auth.signUp({
            email: formData.email,
            password: formData.password,
            options: {
                data: {
                    full_name: formData.fullName,
                    phone_number: formData.phone,
                },
            },
        });

        if (authError) {
            setError(authError.message);
            setLoading(false);
            return;
        }

        // 2. Success, redirect to Map
        if (data.user) {
            navigate("/");
        } else {
            // This should not happen, but just in case
            setError("Registration succeeded but no user data returned.");
        }

        setLoading(false);
    };

    return (
        <div className={styles.registerPageWrapper}>
            <div className={styles.registerContainer}>
                <h1 className={styles.title}>Join OpenHelpMap</h1>
                <p className={styles.subtitle}>Connect with help in your area.</p>

                {error && <div className={styles.errorAlert}>{error}</div>}

                <form onSubmit={handleRegister} className={styles.form}>
                    {/* Full Name */}
                    <div className={styles.inputGroup}>
                        <label className={styles.label} htmlFor="fullName">Full Name</label>
                        <input
                            className={styles.textInput}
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
                        <label className={styles.label} htmlFor="phone">Phone Number</label>
                        <input
                            className={styles.textInput}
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
                        <label className={styles.label} htmlFor="email">Email Address</label>
                        <input
                            className={styles.textInput}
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
                        <label className={styles.label} htmlFor="password">Password</label>
                        <input
                            className={styles.textInput}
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
                    Already have an account? <Link to="/login" className={styles.loginLink}>Log in</Link>
                </div>
            </div>
        </div>
    );
}
