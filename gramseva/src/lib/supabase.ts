/**
 * Supabase Client Configuration
 * Real-time database, authentication, and storage
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

// Environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!supabaseConfigured && import.meta.env.DEV) {
  console.warn(
    'Missing Supabase environment variables. Create .env.local from .env.example for full app functionality.'
  );
}

// Create Supabase client with TypeScript types
export const supabase = createClient<Database>(
  supabaseUrl || 'https://example.supabase.co',
  supabaseAnonKey || 'anon',
  {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  db: {
    schema: 'public',
  },
  global: {
    headers: {
      'x-app-name': 'gramseva-mobile',
    },
  },
});

// ============================================
// AUTHENTICATION HELPERS
// ============================================

/**
 * Sign up new user (Resident)
 */
export const signUpWithPhone = async (phone: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    phone,
    password,
    options: {
      data: {
        role: 'resident',
      },
    },
  });

  if (error) throw error;
  return data;
};

/**
 * Sign in with OTP (Residents)
 */
export const signInWithOTP = async (phone: string) => {
  const { data, error } = await supabase.auth.signInWithOtp({
    phone,
    options: {
      channel: 'sms',
    },
  });

  if (error) throw error;
  return data;
};

/**
 * Verify OTP
 */
export const verifyOTP = async (phone: string, token: string) => {
  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: 'sms',
  });

  if (error) throw error;
  return data;
};

/**
 * Sign in with email/password (Staff: Officers, Dispatchers)
 */
export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
};

/** Free resident access: Supabase emails a one-time magic link. */
export const sendEmailMagicLink = async (email: string) => {
  const { data, error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${window.location.origin}/auth/verified`, shouldCreateUser: true },
  });
  if (error) throw error;
  return data;
};

/** Starts resident verification. A session is created only after the inbox link is opened. */
export const startResidentVerification = async (input: { email: string; fullName: string; phone: string; locality: string; language: string }) => {
  const { data, error } = await supabase.auth.signInWithOtp({
    email: input.email.trim().toLowerCase(),
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${window.location.origin}/auth/verified`,
      data: { full_name: input.fullName.trim(), phone: input.phone, locality: input.locality.trim(), language: input.language },
    },
  });
  if (error) throw error;
  return data;
};

/** Staff/admin password reset. The redirect URL must be allowed in Supabase Auth settings. */
export const sendPasswordReset = async (email: string) => {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw error;
  return data;
};

export const updatePassword = async (password: string) => {
  const { data, error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
  return data;
};

/**
 * Sign out
 */
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

/**
 * Get current user
 */
export const getCurrentUser = async () => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // An unauthenticated visitor is an expected state on the role-selection page,
  // not an application error.
  if (error && error.name !== 'AuthSessionMissingError') throw error;
  return user;
};

/**
 * Get user profile (includes role, department, etc.)
 */
export const getUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*, department:departments(*)')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data;
};

/**
 * Update user profile
 */
export const updateUserProfile = async (
  userId: string,
  updates: Partial<Database['public']['Tables']['profiles']['Update']>
) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// ============================================
// COMPLAINTS
// ============================================

/**
 * Create new complaint
 */
export const createComplaint = async (
  complaint: Database['public']['Tables']['complaints']['Insert']
) => {
  const { data, error } = await supabase
    .from('complaints')
    .insert(complaint)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get complaint by ID
 */
export const getComplaint = async (id: string) => {
  const { data, error } = await supabase
    .from('complaints')
    .select(
      `
      *,
      ward:wards(*),
      department:departments(*),
      assigned_officer:profiles!complaints_assigned_to_fkey(*),
      history:complaint_history(*, actor:profiles(*))
    `
    )
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get complaint by ticket number
 */
export const getComplaintByTicket = async (ticketNumber: string) => {
  const { data, error } = await supabase
    .from('complaints')
    .select(
      `
      *,
      ward:wards(*),
      department:departments(*),
      assigned_officer:profiles!complaints_assigned_to_fkey(*),
      history:complaint_history(*, actor:profiles(*))
    `
    )
    .eq('ticket_number', ticketNumber)
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get complaints for resident
 */
export const getResidentComplaints = async (residentId: string) => {
  const { data, error } = await supabase
    .from('complaints')
    .select('*, ward:wards(*), department:departments(*)')
    .eq('resident_id', residentId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

/**
 * Get complaints for officer (assigned to them)
 */
export const getOfficerComplaints = async (officerId: string) => {
  const { data, error } = await supabase
    .from('complaints')
    .select('*, ward:wards(*), department:departments(*)')
    .eq('assigned_to', officerId)
    .in('status', ['assigned', 'in_progress'])
    .order('sla_deadline', { ascending: true });

  if (error) throw error;
  return data;
};

/**
 * Get complaints for dispatcher (needs triage)
 */
export const getTriageComplaints = async () => {
  const { data, error } = await supabase
    .from('complaints')
    .select('*, ward:wards(*), department:departments(*)')
    .in('status', ['submitted', 'triaged'])
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
};

/** Get staff review queue using intelligence governance. */
export const getStaffComplaintQueue = async (reviewOnly = false) => {
  const { data, error } = await supabase.rpc('staff_complaint_queue', { p_review_only: reviewOnly });
  if (error) throw error;
  return data || [];
};

/** Override AI decision with an auditable staff override. */
export const overrideIntelligenceDecision = async (
  complaintId: string,
  category: string,
  priority: string,
  departmentId: string | null,
  duplicateOf: string | null,
  reason: string
) => {
  const { data, error } = await supabase.rpc('override_intelligence_decision', {
    p_complaint_id: complaintId,
    p_category: category || '',
    p_priority: priority || '',
    p_department_id: departmentId,
    p_duplicate_of: duplicateOf,
    p_reason: reason || '',
  });

  if (error) throw error;
  return data;
};

/** Get active field officers for dispatcher assignment. */
export const getFieldOfficers = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, department_id, ward_ids')
    .eq('role', 'officer')
    .eq('is_active', true)
    .order('full_name');
  if (error) throw error;
  return data;
};

/** Active department workers are visible only to approved staff for assignment. */
export const getDepartmentWorkers = async (departmentId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, department_id, ward_ids')
    .eq('role', 'department_worker' as any)
    .eq('department_id', departmentId)
    .eq('is_active', true)
    .order('full_name');
  if (error) throw error;
  return data;
};

/**
 * Update complaint status
 */
export const updateComplaintStatus = async (
  complaintId: string,
  status: string,
  notes?: string,
  photos?: string[]
) => {
  const { data, error } = await supabase
    .from('complaints')
    .update({ status })
    .eq('id', complaintId)
    .select()
    .single();

  if (error) throw error;

  // Add to history
  if (notes || photos) {
    await supabase.from('complaint_history').insert({
      complaint_id: complaintId,
      action: 'status_change',
      new_value: status,
      notes,
      photos,
    });
  }

  return data;
};

/**
 * Assign complaint to officer
 */
export const assignComplaint = async (
  complaintId: string,
  officerId: string,
  departmentId: string
) => {
  const { data, error } = await supabase
    .from('complaints')
    .update({
      assigned_to: officerId,
      department_id: departmentId,
      status: 'assigned',
    })
    .eq('id', complaintId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Resident verifies resolution
 */
export const verifyResolution = async (
  complaintId: string,
  verified: boolean,
  photo?: string,
  note?: string
) => {
  const { data, error } = await supabase.rpc('verify_complaint_resolution', {
    p_complaint_id: complaintId,
    p_verified: verified,
    p_photo: photo || null,
    p_note: note || null,
  });

  if (error) throw error;
  return data;
};

// ============================================
// REAL-TIME SUBSCRIPTIONS
// ============================================

/**
 * Subscribe to complaint updates
 */
export const subscribeToComplaint = (
  complaintId: string,
  callback: (payload: any) => void
) => {
  return supabase
    .channel(`complaint:${complaintId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'complaints',
        filter: `id=eq.${complaintId}`,
      },
      callback
    )
    .subscribe();
};

/**
 * Subscribe to complaint history
 */
export const subscribeToComplaintHistory = (
  complaintId: string,
  callback: (payload: any) => void
) => {
  return supabase
    .channel(`history:${complaintId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'complaint_history',
        filter: `complaint_id=eq.${complaintId}`,
      },
      callback
    )
    .subscribe();
};

/**
 * Subscribe to officer's queue
 */
export const subscribeToOfficerQueue = (
  officerId: string,
  callback: (payload: any) => void
) => {
  return supabase
    .channel(`officer_queue:${officerId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'complaints',
        filter: `assigned_to=eq.${officerId}`,
      },
      callback
    )
    .subscribe();
};

// ============================================
// STORAGE (Photos/Audio)
// ============================================

/**
 * Upload file to Supabase Storage
 */
export const uploadFile = async (
  bucket: string,
  path: string,
  file: File | Blob
) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) throw error;

  // Evidence buckets are private. Store a path and request a signed URL only when an
  // authorized resident or staff member needs to view the evidence.
  return data.path;
};

/**
 * Upload complaint photo
 */
export const uploadComplaintPhoto = async (file: File, complaintId: string) => {
  const fileName = `${complaintId}/${Date.now()}-${file.name}`;
  return uploadFile('complaint-photos', fileName, file);
};

/**
 * Upload audio recording
 */
export const uploadAudio = async (blob: Blob, complaintId: string) => {
  const fileName = `${complaintId}/${Date.now()}.webm`;
  return uploadFile('complaint-audio', fileName, blob);
};

/**
 * Delete file from storage
 */
export const deleteFile = async (bucket: string, path: string) => {
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw error;
};

// ============================================
// DEPARTMENTS & WARDS
// ============================================

/**
 * Get all departments
 */
export const getDepartments = async () => {
  const { data, error } = await supabase
    .from('departments')
    .select('*')
    .eq('is_active', true)
    .order('name');

  if (error) throw error;
  return data;
};

/**
 * Get all wards
 */
export const getWards = async () => {
  const { data, error } = await supabase
    .from('wards')
    .select('*')
    .order('ward_number');

  if (error) throw error;
  return data;
};

/**
 * Get ward by location (point-in-polygon query)
 */
export const getWardByLocation = async (lat: number, lng: number) => {
  const { data, error } = await supabase.rpc('get_ward_by_location', {
    lat,
    lng,
  });

  if (error) throw error;
  return data;
};

// ============================================
// ANALYTICS
// ============================================

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async () => {
  const { data, error } = await supabase.rpc('get_dashboard_stats');

  if (error) throw error;
  return data;
};

/**
 * Get department performance
 */
export const getDepartmentPerformance = async () => {
  const { data, error } = await supabase.rpc('get_department_performance');

  if (error) throw error;
  return data;
};

// Export types for use in components
export type Complaint = Database['public']['Tables']['complaints']['Row'];
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Department = Database['public']['Tables']['departments']['Row'];
export type Ward = Database['public']['Tables']['wards']['Row'];
export type ComplaintHistory =
  Database['public']['Tables']['complaint_history']['Row'];
