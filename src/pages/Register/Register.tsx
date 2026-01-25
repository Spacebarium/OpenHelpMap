import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabase";

export default function Register() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form State
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // 1. Sign Up
        const { data, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    // Optional: Auto-generate an avatar based on their name
                    avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random`,
                },
            },
        });

        if (authError) {
            setError(authError.message);
            setLoading(false);
            return;
        }

        // 2. Success Handling
        if (data.session) {
            // Auto-login happened (if email confirmation is disabled in Supabase)
            navigate("/");
        } else {
            // Email confirmation required
            alert("Registration successful! Please check your email to verify your account.");
            navigate("/login");
        }
        setLoading(false);
    };

    return (
        <div>
            <h2>Create Account</h2>
            <p>Join the Crisis Relief Network</p>

            {error && <div style={{ color: "red" }}>{error}</div>}

            <form onSubmit={handleRegister}>
                <div>
                    <label>Full Name</label>
                    <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                    />
                </div>

                <div>
                    <label>Email address</label>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>

                <div>
                    <label>Password</label>
                    <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? "Creating account..." : "Sign up"}
                </button>
            </form>

            <p>
                Already have an account? <Link to="/login">Sign in</Link>
            </p>
        </div>
    );
}
