import { createClient } from '@supabase/supabase-js';

// You need to replace these with your actual details from the Supabase dashboard
const supabaseUrl = 'https://dyowksbaqgpkdjjfvkvg.supabase.co';
const supabaseAnonKey ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR5b3drc2JhcWdwa2RqamZ2a3ZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5Njk1NzgsImV4cCI6MjA4MzU0NTU3OH0.omIXZ65I0yGfzmZJq0nof5K7aJlNwuyBUVJZNtbaqX4E';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);