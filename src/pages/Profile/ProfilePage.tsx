import { useEffect, useState } from "react";
import { supabase } from "../../services/supabase";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";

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
        <div>
            <h1>Profile Debug</h1>

            {error && <div style={{ color: "red" }}>Error: {error}</div>}

            {profile ? (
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
            )}

            <hr />

            <button onClick={handleSignOut}>Sign Out</button>

            <br />
            <br />

            {/* Raw JSON Dump for debugging */}
            <pre>{JSON.stringify(profile, null, 2)}</pre>
        </div>
    );
}
