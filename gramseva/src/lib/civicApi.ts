import { supabase, supabaseConfigured } from '@/lib/supabase';
import { coarsenLocation } from '@/lib/utils';
import { makeAccessCode, type ComplaintStage } from '@/lib/workflow';

export type PublicIssue = {
  id: string;
  category: string;
  status: ComplaintStage;
  latitude: number;
  longitude: number;
  areaLabel: string;
  createdAt: string;
  followerCount?: number;
};

export type SubmitComplaintInput = {
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  address?: string;
  latitude?: number;
  longitude?: number;
  language?: string;
  residentId?: string | null;
  files?: File[];
};

export type SubmissionReceipt = {
  id: string;
  ticketNumber: string;
  accessCode: string;
  status: ComplaintStage;
  slaDeadline?: string | null;
};

export type TrackedComplaint = {
  id: string;
  ticketNumber: string;
  category: string;
  description: string;
  status: ComplaintStage;
  priority: 'low' | 'medium' | 'high' | 'critical';
  address?: string | null;
  slaDeadline?: string | null;
  createdAt: string;
  resolutionNotes?: string | null;
};

const DEMO_COMPLAINTS_KEY = 'gramseva-demo-complaints';
export function isDemoResident(userId?: string | null) { return Boolean(userId?.startsWith('demo-resident-')); }
type DemoComplaint = TrackedComplaint & { accessCode: string; photoCount: number; address?: string; latitude?: number; longitude?: number };
function readDemoComplaints(): DemoComplaint[] { try { return JSON.parse(window.localStorage.getItem(DEMO_COMPLAINTS_KEY) || '[]'); } catch { return []; } }
function writeDemoComplaints(items: DemoComplaint[]) { window.localStorage.setItem(DEMO_COMPLAINTS_KEY, JSON.stringify(items)); }

/** Local-only preview repository. It is never used for a verified Supabase account. */
export function submitDemoComplaint(input: SubmitComplaintInput): SubmissionReceipt {
  const accessCode = makeAccessCode(); const now = new Date(); const ticketNumber = `GS-DEMO-${String(now.getTime()).slice(-6)}`;
  const item: DemoComplaint = { id: crypto.randomUUID(), ticketNumber, accessCode, category: input.category, description: input.description, priority: input.priority, address: input.address, latitude: input.latitude, longitude: input.longitude, status: 'submitted', slaDeadline: new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString(), createdAt: now.toISOString(), resolutionNotes: null, photoCount: input.files?.length || 0 };
  writeDemoComplaints([item, ...readDemoComplaints()]);
  return { id: item.id, ticketNumber, accessCode, status: item.status, slaDeadline: item.slaDeadline };
}
export function getDemoComplaints() { return readDemoComplaints(); }
export function getDemoComplaint(ticketNumber: string) { return readDemoComplaints().find((item) => item.ticketNumber === ticketNumber.toUpperCase()); }

const sampleIssues: PublicIssue[] = [
  { id: 'sample-water', category: 'Water supply', status: 'in_progress', latitude: 17.39, longitude: 78.49, areaLabel: 'Ward 4', createdAt: new Date(Date.now() - 86_400_000).toISOString(), followerCount: 6 },
  { id: 'sample-roads', category: 'Road safety', status: 'assigned', latitude: 17.4, longitude: 78.47, areaLabel: 'Ward 7', createdAt: new Date(Date.now() - 172_800_000).toISOString(), followerCount: 3 },
  { id: 'sample-waste', category: 'Waste collection', status: 'submitted', latitude: 17.37, longitude: 78.5, areaLabel: 'Ward 2', createdAt: new Date().toISOString(), followerCount: 2 },
];

export function toPublicIssue(issue: Record<string, unknown>): PublicIssue {
  return {
    id: String(issue.id),
    category: String(issue.category),
    status: issue.status as ComplaintStage,
    latitude: Number(issue.latitude),
    longitude: Number(issue.longitude),
    areaLabel: String(issue.area_label || 'Nearby ward'),
    createdAt: String(issue.created_at),
    followerCount: Number(issue.follower_count || 0),
  };
}

export async function getPublicNearbyIssues(): Promise<PublicIssue[]> {
  if (!supabaseConfigured) return sampleIssues;
  const { data, error } = await supabase.rpc('get_public_nearby_issues', { p_limit: 100 });
  if (error) throw error;
  return (data || []).map((issue: Record<string, unknown>) => toPublicIssue(issue));
}

export async function submitSecureComplaint(input: SubmitComplaintInput): Promise<SubmissionReceipt> {
  if (!supabaseConfigured) {
    throw new Error('Live reporting is not configured yet. Add the Supabase project settings before submitting.');
  }
  const accessCode = makeAccessCode();
  const location = input.latitude != null && input.longitude != null
    ? coarsenLocation(input.latitude, input.longitude)
    : undefined;
  const { data, error } = await supabase.rpc('create_secure_complaint', {
    p_description: input.description,
    p_category: input.category,
    p_priority: input.priority,
    p_address: input.address || null,
    p_latitude: input.latitude ?? null,
    p_longitude: input.longitude ?? null,
    p_public_latitude: location?.lat ?? null,
    p_public_longitude: location?.lng ?? null,
    p_language: input.language || 'en',
    p_access_code: accessCode,
  });
  if (error) throw error;
  const receipt = Array.isArray(data) ? data[0] : data;
  if (!receipt) throw new Error('The service did not return a tracking receipt.');
  const complaintId = String(receipt.id);
  const photoUrls: string[] = [];
  for (const file of input.files || []) photoUrls.push(await uploadComplaintEvidence(file, complaintId, accessCode));
  if (photoUrls.length) {
    const update = await supabase.rpc('append_complaint_media', { p_complaint_id: complaintId, p_photo_urls: photoUrls, p_access_code: accessCode });
    if (update.error) throw update.error;
  }
  // Classification is advisory and intentionally non-blocking: a provider outage never loses a resident report.
  void supabase.functions.invoke('classify-complaint', { body: { complaintId, complaintText: input.description, language: input.language || 'en' } });
  return { id: complaintId, ticketNumber: String(receipt.ticket_number), accessCode, status: 'submitted', slaDeadline: receipt.sla_deadline as string | null };
}

/** Uploads evidence through a server-side function so guest files never need a public storage policy. */
export async function uploadComplaintEvidence(file: File, complaintId: string, accessCode?: string) {
  const body = new FormData();
  body.set('file', file); body.set('complaint_id', complaintId); if (accessCode) body.set('access_code', accessCode);
  const { data, error } = await supabase.functions.invoke('complaint-media', { body });
  if (!error && data?.path) return String(data.path);

  // A local/private pilot may not have the Edge Function deployed yet. The
  // fallback still uses the private bucket and its complaint-specific RLS policy.
  const extension = file.name.split('.').pop()?.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'jpg';
  const path = `${complaintId}/${crypto.randomUUID()}.${extension}`;
  const direct = await supabase.storage.from('complaint-photos').upload(path, file, {
    cacheControl: '3600', upsert: false, contentType: file.type || 'image/jpeg',
  });
  if (!direct.error) return direct.data.path;
  const detail = error?.message || direct.error.message || 'Private evidence upload is unavailable.';
  throw new Error(`Photo evidence could not be uploaded. ${detail} Run the latest workflow SQL and deploy complaint-media before retrying.`);
}

export function readableSubmissionError(error: unknown) {
  const value = error as { message?: string; details?: string; hint?: string; context?: { message?: string } } | undefined;
  const message = value?.message || value?.context?.message || value?.details || 'We could not submit the report.';
  if (/create_secure_complaint|function .* does not exist|schema cache/i.test(message)) return 'Database setup is incomplete. Run 04_VERIFIED_DEPARTMENT_WORKFLOW.sql in Supabase, then try again.';
  if (/jwt|auth|verified resident/i.test(message)) return 'Your sign-in has expired. Sign in again, then submit the report.';
  return message;
}

export async function findPossibleDuplicates(category: string, latitude?: number, longitude?: number): Promise<PublicIssue[]> {
  if (!supabaseConfigured || latitude == null || longitude == null) return [];
  const { data, error } = await supabase.rpc('find_possible_duplicates', { p_category: category, p_latitude: latitude, p_longitude: longitude, p_limit: 3 });
  if (error) throw error;
  return (data || []).map((issue: Record<string, unknown>) => toPublicIssue(issue));
}

export async function followIssue(issueId: string) {
  const { error } = await supabase.from('complaint_followers').upsert({ complaint_id: issueId, user_id: (await supabase.auth.getUser()).data.user?.id }, { onConflict: 'complaint_id,user_id' });
  if (error) throw error;
}

export async function trackComplaint(ticketNumber: string, accessCode: string): Promise<TrackedComplaint> {
  if (!supabaseConfigured) throw new Error('Secure tracking becomes available after Supabase is configured.');
  const { data, error } = await supabase.rpc('track_secure_complaint', { p_ticket_number: ticketNumber, p_access_code: accessCode });
  if (error) throw error;
  const item = Array.isArray(data) ? data[0] : data;
  if (!item) throw new Error('We could not find that report. Check both the ticket number and private access code.');
  return {
    id: String(item.id), ticketNumber: String(item.ticket_number), category: String(item.category),
    description: String(item.description), status: item.status as ComplaintStage,
    priority: item.priority, address: item.location_address, slaDeadline: item.sla_deadline,
    createdAt: String(item.created_at), resolutionNotes: item.resolution_notes,
  };
}
