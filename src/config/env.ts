const env = {
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
    supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
};

const missing = Object.entries(env)
    .filter(([, value]) => !value)
    .map(([key]) => key);

if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
}

export default env as Record<keyof typeof env, string>;
