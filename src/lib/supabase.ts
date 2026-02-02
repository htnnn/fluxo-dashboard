
import { createClient } from '@supabase/supabase-js';

// Access environment variables (Vite prefix required)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase environment variables. Check .env file.');
    // Fallback to empty strings to allow app to render error UI instead of white screen crash
}
// Ensure we don't pass undefined to createClient
export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');
