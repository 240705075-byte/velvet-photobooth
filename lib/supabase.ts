import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://fbaqviryeqsucafmjfli.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_5Qy9p8lyAId7oZRzXgq5mA_PjtWelWD';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});