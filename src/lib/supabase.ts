import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ligxnopytthzfvcphurk.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxpZ3hub3B5dHRoemZ2Y3BodXJrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA3MTI4MDAsImV4cCI6MjA3NjI4ODgwMH0.LoEO6nVqb0aLWEKkWRpJVA6C40kX7EuTufYv0q2KYOA';

export const supabase = createClient(supabaseUrl, supabaseKey);
