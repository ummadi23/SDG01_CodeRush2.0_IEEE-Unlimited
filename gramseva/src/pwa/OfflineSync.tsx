import { useEffect } from 'react';
import { submitSecureComplaint } from '@/lib/civicApi';
import { setupOfflineSync } from './offlineQueue';
import { supabase } from '@/lib/supabase';
import { uploadComplaintEvidence } from '@/lib/civicApi';

export default function OfflineSync() {
  useEffect(() => setupOfflineSync(async (action: any) => {
    if (action.type === 'complaint_submission') return submitSecureComplaint(action.payload);
    if (action.type === 'officer_status_update') {
      const paths: string[] = [];
      for (const file of action.payload.evidence || []) paths.push(await uploadComplaintEvidence(file, action.payload.complaintId));
      const { error } = await supabase.rpc('transition_complaint', { p_complaint_id: action.payload.complaintId, p_status: action.payload.nextStage, p_reason: action.payload.reason, p_notes: action.payload.notes, p_photos: paths });
      if (error) throw error;
      return;
    }
    throw new Error(`Unsupported queued action: ${action.type}`);
  }), []);
  return null;
}
