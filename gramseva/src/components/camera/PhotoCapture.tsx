/**
 * PhotoCapture Component
 * Camera capture with EXIF location extraction and preview
 */

import { useEffect } from 'react';
import { Camera, Upload, X, MapPin, Calendar, Smartphone, AlertCircle } from 'lucide-react';
import { useCamera, type CameraPhoto } from '@/hooks/useCamera';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn, formatFileSize, formatDate } from '@/lib/utils';

interface PhotoCaptureProps {
  onPhotoCapture: (photo: CameraPhoto) => void;
  onCancel?: () => void;
  maxPhotos?: number;
  className?: string;
}

export function PhotoCapture({
  onPhotoCapture,
  onCancel,
  maxPhotos = 3,
  className,
}: PhotoCaptureProps) {
  const { photo, isCapturing, isProcessing, error, capturePhoto, clearPhoto } = useCamera();

  // Pass photo to parent when captured
  useEffect(() => {
    if (photo) {
      onPhotoCapture(photo);
    }
  }, [photo, onPhotoCapture]);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Capture Options */}
      {!photo && (
        <div className="space-y-3">
          <div className="text-center space-y-2">
            <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
              <Camera className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Add Photo Evidence</h3>
            <p className="text-sm text-muted-foreground">
              Take a clear photo showing the issue
            </p>
          </div>

          <div className="grid gap-3">
            <Button
              size="lg"
              onClick={capturePhoto}
              disabled={isCapturing || isProcessing}
              className="w-full h-14"
            >
              <Camera className="mr-2 h-5 w-5" />
              {isCapturing ? 'Opening Camera...' : 'Take Photo'}
            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={capturePhoto}
              disabled={isCapturing || isProcessing}
              className="w-full h-14"
            >
              <Upload className="mr-2 h-5 w-5" />
              Upload from Gallery
            </Button>
          </div>

          {onCancel && (
            <Button
              variant="ghost"
              onClick={onCancel}
              className="w-full"
            >
              Skip Photo
            </Button>
          )}

          {/* Tips */}
          <Card className="p-4 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm">
                <p className="font-medium text-blue-900 dark:text-blue-100">
                  Photo Tips:
                </p>
                <ul className="text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
                  <li>Take photo at the exact location</li>
                  <li>Include landmarks or street signs</li>
                  <li>Ensure good lighting</li>
                  <li>Show the full issue clearly</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Photo Preview */}
      {photo && (
        <div className="space-y-4">
          <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-muted">
            <img
              src={photo.preview}
              alt="Captured complaint photo"
              className="w-full h-full object-cover"
            />
            <Button
              size="icon"
              variant="destructive"
              onClick={clearPhoto}
              className="absolute top-2 right-2 h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Photo Metadata */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Size:</span>
              <span className="font-medium">{formatFileSize(photo.size)}</span>
            </div>

            {photo.dimensions && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Dimensions:</span>
                <span className="font-medium">
                  {photo.dimensions.width} × {photo.dimensions.height}
                </span>
              </div>
            )}

            {photo.exif?.dateTime && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Captured:
                </span>
                <span className="font-medium">
                  {formatDate(new Date(photo.exif.dateTime))}
                </span>
              </div>
            )}

            {photo.exif?.make && photo.exif?.model && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Smartphone className="h-4 w-4" />
                  Device:
                </span>
                <span className="font-medium">
                  {photo.exif.make} {photo.exif.model}
                </span>
              </div>
            )}

            {/* GPS Location */}
            {photo.location ? (
              <Card className="p-3 bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
                <div className="flex items-start gap-2">
                  <MapPin className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-green-900 dark:text-green-100">
                        Location Detected
                      </p>
                      <Badge variant="success" className="text-xs">
                        GPS
                      </Badge>
                    </div>
                    <p className="text-xs text-green-800 dark:text-green-200 font-mono">
                      {photo.location.latitude.toFixed(6)}, {photo.location.longitude.toFixed(6)}
                    </p>
                    {photo.location.altitude && (
                      <p className="text-xs text-green-700 dark:text-green-300">
                        Altitude: {Math.round(photo.location.altitude)}m
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="p-3 bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
                <div className="flex items-start gap-2">
                  <MapPin className="h-5 w-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100">
                      No GPS Data
                    </p>
                    <p className="text-xs text-yellow-800 dark:text-yellow-200 mt-1">
                      Location will be set manually in next step
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={clearPhoto}
              className="flex-1"
            >
              <Camera className="mr-2 h-4 w-4" />
              Retake
            </Button>
            {onCancel && (
              <Button
                variant="ghost"
                onClick={onCancel}
                className="flex-1"
              >
                Remove
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <Card className="p-4 bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-red-900 dark:text-red-100">
                Error
              </p>
              <p className="text-sm text-red-800 dark:text-red-200">
                {error}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Processing State */}
      {isProcessing && (
        <div className="text-center py-4">
          <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            Processing image...
          </div>
        </div>
      )}
    </div>
  );
}
