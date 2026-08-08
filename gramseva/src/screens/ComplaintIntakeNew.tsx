/**
 * Complaint Intake Screen (Mobile-First with Voice)
 * Multi-channel input: Text, Voice, Photo
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MobileLayout from '@/components/mobile/MobileLayout';
import { VoiceRecorderWithAI } from '@/components/voice';
import { PhotoCapture, PhotoGallery } from '@/components/camera';
import type { CameraPhoto } from '@/hooks/useCamera';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  Mic,
  Camera,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { findPossibleDuplicates, isDemoResident, readableSubmissionError, submitDemoComplaint, submitSecureComplaint, type PublicIssue, type SubmissionReceipt } from '@/lib/civicApi';
import { formatDateTime } from '@/lib/utils';
import { ShieldCheck, Copy, Loader2 } from 'lucide-react';
import { queueComplaint } from '@/pwa/offlineQueue';
import LocationMap, { type MapPoint } from '@/components/map/LocationMap';
import { useAuthStore } from '@/store/authStore';
import { classifyForPreview, normalizeCodeMixedText } from '@/lib/intelligence';

type InputMode = 'text' | 'voice' | 'photo';

const CATEGORIES = [
  { id: 'water_supply', label: 'Water Supply', icon: '💧' },
  { id: 'sewage', label: 'Sewage & Drainage', icon: '🚰' },
  { id: 'roads', label: 'Roads & Potholes', icon: '🛣️' },
  { id: 'electricity', label: 'Electricity', icon: '⚡' },
  { id: 'garbage', label: 'Garbage', icon: '🗑️' },
  { id: 'streetlight', label: 'Street Lights', icon: '💡' },
];

export default function ComplaintIntakeNew() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [step, setStep] = useState<'mode' | 'input' | 'location' | 'review'>('mode');
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [formData, setFormData] = useState({
    description: '',
    category: '',
    urgency: 'medium',
    aiConfidence: 0,
    address: '',
    ward: '',
    consent: false,
  });
  const [photos, setPhotos] = useState<CameraPhoto[]>([]);
  const [isAddingPhoto, setIsAddingPhoto] = useState(false);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [coordinates, setCoordinates] = useState<MapPoint | undefined>();
  const [duplicates, setDuplicates] = useState<PublicIssue[]>([]);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);

  const handleModeSelect = (mode: InputMode) => {
    setInputMode(mode);
    if (mode === 'photo') {
      setIsAddingPhoto(true);
    }
    setStep('input');
  };

  const handlePhotoCapture = (photo: CameraPhoto) => {
    setPhotos([...photos, photo]);
    setIsAddingPhoto(false);

    if (photo.location) setCoordinates({ latitude: photo.location.latitude, longitude: photo.location.longitude, accuracy: photo.location.accuracy });

    // If photo has GPS location, pre-fill address
    if (photo.location && !formData.address) {
      setFormData({
        ...formData,
        address: `GPS: ${photo.location.latitude.toFixed(4)}, ${photo.location.longitude.toFixed(4)}`,
      });
    }
  };

  const handlePhotoNext = () => {
    if (photos.length === 0) {
      alert('Please capture at least one photo');
      return;
    }

    // Auto-classify based on first photo's EXIF data
    setFormData({
      ...formData,
      category: 'general',
      urgency: 'medium',
      aiConfidence: 0.6,
    });

    setStep('location');
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleVoiceComplete = (data: {
    transcript: string;
    classification: {
      category: string;
      urgency: string;
      confidence: number;
    };
  }) => {
    setFormData({
      ...formData,
      description: data.transcript,
      category: data.classification.category,
      urgency: data.classification.urgency,
      aiConfidence: data.classification.confidence,
    });
    setStep('location');
  };

  const handleTextSubmit = () => {
    const suggestion = classifyForPreview(normalizeCodeMixedText(formData.description));
    setFormData({
      ...formData,
      description: normalizeCodeMixedText(formData.description),
      category: suggestion.category,
      urgency: suggestion.urgency,
      aiConfidence: suggestion.confidence / 100,
    });
    setStep('location');
  };

  const handleLocationNext = async () => {
    if (photos.length === 0) {
      setSubmitError('A clear photo is required for every report.');
      return;
    }
    if (!coordinates) {
      setSubmitError('GPS is required. Use GPS or place the pin at the exact issue location.');
      return;
    }
    setSubmitError(null);
    setCheckingDuplicates(true);
    try { setDuplicates(await findPossibleDuplicates(formData.category || 'other', coordinates?.latitude, coordinates?.longitude)); }
    catch { setDuplicates([]); }
    finally { setCheckingDuplicates(false); }
    setStep('review');
  };

  const handleSubmit = async () => {
    if (photos.length === 0 || !coordinates) {
      setSubmitError('Submit requires at least one photo and an exact GPS location.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const firstGps = photos.find((photo) => photo.location)?.location;
      const submission = {
        description: formData.description || 'Photo report submitted for review.',
        category: formData.category || 'other',
        priority: formData.urgency as 'low' | 'medium' | 'high' | 'critical',
        address: formData.address,
        latitude: coordinates?.latitude ?? firstGps?.latitude,
        longitude: coordinates?.longitude ?? firstGps?.longitude,
        files: photos.map((photo) => photo.file),
      };
      if (!navigator.onLine) {
        await queueComplaint(submission);
        setSubmitError('Your report is safely queued on this device. Reconnect to submit it and receive your private ticket.');
        return;
      }
      const nextReceipt = isDemoResident(user?.id) ? submitDemoComplaint(submission) : await submitSecureComplaint(submission);
      setReceipt(nextReceipt);
    } catch (error) {
      setSubmitError(readableSubmissionError(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <MobileLayout title="Report received" showBack={false} showBottomNav={false}>
        <div className="civic-page space-y-4">
          <div className="civic-receipt">
            <div className="flex items-start gap-3"><span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-100"><CheckCircle className="h-7 w-7 text-emerald-700" /></span><div><h2 className="text-xl font-bold text-slate-900">Your report is safely logged</h2><p className="mt-1 text-sm text-slate-600">We will notify you when the status changes.</p></div></div>
            <div className="mt-6 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Ticket number</p><p className="mt-1 font-mono text-lg font-bold text-slate-900">{receipt.ticketNumber}</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Account tracking</p><p className="mt-1 text-sm text-slate-700">This report is saved to your verified GramSeva account.</p></div>{receipt.slaDeadline && <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Expected next update</p><p className="mt-1 font-medium text-slate-800">By {formatDateTime(receipt.slaDeadline)}</p></div>}</div>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-cyan-50 p-3 text-xs text-cyan-900"><ShieldCheck className="h-4 w-4 shrink-0 text-teal-700" />Your contact details, exact location, and photos are protected. The nearby map only shows an approximate issue marker.</div>
            <button onClick={() => navigator.clipboard.writeText(`${receipt.ticketNumber} ${receipt.accessCode}`)} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-teal-200 bg-white font-semibold text-teal-800"><Copy className="h-4 w-4" />Copy ticket and code</button>
          </div>
          <Button className="w-full" size="lg" onClick={() => navigate('/track')}>Track this report</Button>
          <Button className="w-full" variant="outline" onClick={() => navigate('/resident-home')}>Back to home</Button>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout
      title="File Complaint"
      subtitle="Report an issue in your area"
      showBack
      onBack={() => {
        if (step === 'mode') navigate(-1);
        else if (step === 'input') setStep('mode');
        else if (step === 'location') setStep('input');
        else if (step === 'review') setStep('location');
      }}
    >
      <div className="p-4 space-y-4">
        {/* Progress Indicator */}
        <div className="flex items-center justify-between mb-6">
          {['mode', 'input', 'location', 'review'].map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div
                className={cn(
                  'h-2 flex-1 rounded-full transition-colors',
                  step === s || i < ['mode', 'input', 'location', 'review'].indexOf(step)
                    ? 'bg-primary'
                    : 'bg-gray-200'
                )}
              />
            </div>
          ))}
        </div>

        {/* Step 1: Mode Selection */}
        {step === 'mode' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                How would you like to report?
              </h2>
              <p className="text-sm text-gray-600">
                Choose your preferred input method
              </p>
            </div>

            <div className="grid gap-3">
              <Card
                className="cursor-pointer hover:shadow-lg transition-all border-2 hover:border-primary"
                onClick={() => handleModeSelect('text')}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                      <FileText className="h-7 w-7 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        Type It
                      </h3>
                      <p className="text-sm text-gray-600">
                        Write your complaint in text
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400" />
                  </div>
                </CardContent>
              </Card>

              <Card
                className="cursor-pointer hover:shadow-lg transition-all border-2 hover:border-primary bg-gradient-to-br from-purple-50 to-blue-50"
                onClick={() => handleModeSelect('voice')}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                      <Mic className="h-7 w-7 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900">
                          Voice Input
                        </h3>
                        <Badge variant="secondary" className="text-xs">
                          Recommended
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">
                        Speak your complaint (6 languages)
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400" />
                  </div>
                </CardContent>
              </Card>

              <Card
                className="cursor-pointer hover:shadow-lg transition-all border-2 hover:border-primary"
                onClick={() => handleModeSelect('photo')}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                      <Camera className="h-7 w-7 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        Take Photo
                      </h3>
                      <p className="text-sm text-gray-600">
                        Upload photo with GPS location
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Step 2: Input */}
        {step === 'input' && (
          <div className="space-y-4">
            {inputMode === 'voice' ? (
              <>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">
                    🎤 Voice Input
                  </h2>
                  <p className="text-sm text-gray-600">
                    Speak clearly and describe the issue
                  </p>
                </div>
                <VoiceRecorderWithAI
                  onComplete={handleVoiceComplete}
                  onCancel={() => setStep('mode')}
                />
              </>
            ) : inputMode === 'photo' ? (
              <>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">
                    📸 Photo Evidence
                  </h2>
                  <p className="text-sm text-gray-600">
                    Take photos showing the issue clearly
                  </p>
                </div>

                {isAddingPhoto || photos.length === 0 ? (
                  <PhotoCapture
                    onPhotoCapture={handlePhotoCapture}
                    onCancel={photos.length > 0 ? () => setIsAddingPhoto(false) : undefined}
                  />
                ) : (
                  <Card>
                    <CardContent className="pt-6 space-y-4">
                      <PhotoGallery
                        photos={photos}
                        onRemove={handleRemovePhoto}
                        onAdd={() => setIsAddingPhoto(true)}
                        maxPhotos={3}
                      />

                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-2 block">
                          Describe what the photos show (optional)
                        </label>
                        <textarea
                          value={formData.description}
                          onChange={(e) =>
                            setFormData({ ...formData, description: e.target.value })
                          }
                          placeholder="Add any additional details..."
                          className="w-full min-h-[80px] p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                      </div>

                      <Button onClick={handlePhotoNext} className="w-full">
                        Next: Add Location
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">
                    Describe the Issue
                  </h2>
                  <p className="text-sm text-gray-600">
                    Provide details about the problem
                  </p>
                </div>
                <Card>
                  <CardContent className="pt-6 space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Description *
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({ ...formData, description: e.target.value })
                        }
                        placeholder="Describe the issue in detail..."
                        className="w-full min-h-[120px] p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {formData.description.length}/500 characters
                      </p>
                    </div>

                    <Button
                      onClick={handleTextSubmit}
                      disabled={formData.description.length < 10}
                      className="w-full"
                    >
                      Next: Add Location
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}

        {/* Step 3: Location (Simplified for now) */}
        {step === 'location' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Location
              </h2>
              <p className="text-sm text-gray-600">
                Where is the issue located?
              </p>
            </div>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Issue category</label>
                  <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 text-sm">
                    <option value="general">General civic issue</option>
                    {CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Address or Landmark
                  </label>
                  <Input
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder="Near City Center, Main Road..."
                  />
                </div>

                <div className="rounded-xl border border-teal-100 bg-teal-50 p-3"><p className="text-sm font-bold text-teal-950">Required evidence</p><p className="mt-1 text-xs text-teal-800">Every report needs at least one photo and GPS. Photos can use EXIF GPS; otherwise use the live GPS button below.</p>{photos.length === 0 || isAddingPhoto ? <div className="mt-3"><PhotoCapture onPhotoCapture={handlePhotoCapture} onCancel={photos.length > 0 ? () => setIsAddingPhoto(false) : undefined} /></div> : <PhotoGallery photos={photos} onRemove={handleRemovePhoto} onAdd={() => setIsAddingPhoto(true)} maxPhotos={3} />}</div>

                <LocationMap value={coordinates} onChange={setCoordinates} addressQuery={formData.address} editable heightClassName="h-64" />

                {!coordinates && <p className="text-xs text-amber-800">GPS is mandatory. Enable location permission or place the pin exactly where the issue is located.</p>}

                {submitError && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{submitError}</p>}

                <Button onClick={handleLocationNext} disabled={checkingDuplicates} className="w-full">
                  {checkingDuplicates ? 'Checking nearby reports…' : 'Next: Review'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 4: Review */}
        {step === 'review' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Review & Submit
              </h2>
              <p className="text-sm text-gray-600">
                Check your complaint details
              </p>
            </div>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-1">
                    Description
                  </p>
                  <p className="text-sm text-gray-900">{formData.description}</p>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-600 mb-1">
                    AI Classification
                  </p>
                  <div className="flex items-center gap-2">
                    <Badge>{formData.category}</Badge>
                    <Badge
                      variant={
                        formData.urgency === 'critical'
                          ? 'destructive'
                          : formData.urgency === 'high'
                          ? 'warning'
                          : 'secondary'
                      }
                    >
                      {formData.urgency}
                    </Badge>
                    <span className="text-xs text-gray-600">
                      {Math.round(formData.aiConfidence * 100)}% confidence
                    </span>
                  </div>
                </div>

                {formData.address && (
                  <div>
                    <p className="text-xs font-medium text-gray-600 mb-1">
                      Location
                    </p>
                    <p className="text-sm text-gray-900">{formData.address}</p>
                  </div>
                )}

                {photos.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-gray-600 mb-2">
                      Photos ({photos.length})
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {photos.map((photo, index) => (
                        <div
                          key={index}
                          className="relative aspect-square rounded-lg overflow-hidden border"
                        >
                          <img
                            src={photo.preview}
                            alt={`Photo ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {photo.location && (
                            <Badge
                              variant="success"
                              className="absolute top-1 right-1 text-xs h-5"
                            >
                              GPS
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {duplicates.length > 0 && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3"><p className="text-sm font-bold text-amber-900">A similar nearby issue may already be open</p><p className="mt-1 text-xs text-amber-800">You can follow it instead, or continue to report additional evidence.</p><div className="mt-2 space-y-1">{duplicates.map((issue) => <p key={issue.id} className="text-xs text-slate-700">• {issue.category} — {issue.areaLabel}</p>)}</div><button type="button" onClick={() => navigate('/nearby')} className="mt-3 text-sm font-bold text-teal-800">View nearby issues</button></div>}

                <div className="flex items-start gap-2 p-3 bg-blue-50 rounded border border-blue-200">
                  <input
                    type="checkbox"
                    checked={formData.consent}
                    onChange={(e) =>
                      setFormData({ ...formData, consent: e.target.checked })
                    }
                    className="mt-1"
                    id="consent"
                  />
                  <label htmlFor="consent" className="text-xs text-gray-700">
                    I consent to submit this complaint. My identity will be kept
                    confidential.
                  </label>
                </div>

                {submitError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{submitError}</p>}
                <Button
                  onClick={handleSubmit}
                  disabled={!formData.consent || submitting || photos.length === 0 || !coordinates}
                  className="w-full"
                  size="lg"
                >
                  {submitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <CheckCircle className="mr-2 h-5 w-5" />}
                  {submitting ? 'Submitting securely…' : 'Submit Complaint'}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
