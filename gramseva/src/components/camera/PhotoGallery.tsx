/**
 * PhotoGallery Component
 * Display and manage multiple photos with EXIF data
 */

import { Camera, MapPin, X, ZoomIn } from 'lucide-react';
import type { CameraPhoto } from '@/hooks/useCamera';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn, formatFileSize } from '@/lib/utils';

interface PhotoGalleryProps {
  photos: CameraPhoto[];
  onRemove: (index: number) => void;
  onAdd?: () => void;
  maxPhotos?: number;
  className?: string;
}

export function PhotoGallery({
  photos,
  onRemove,
  onAdd,
  maxPhotos = 3,
  className,
}: PhotoGalleryProps) {
  const canAddMore = photos.length < maxPhotos;

  return (
    <div className={cn('space-y-3', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-medium">Photos</h4>
          <p className="text-xs text-muted-foreground">
            {photos.length} of {maxPhotos} photos
          </p>
        </div>
        {canAddMore && onAdd && (
          <Button
            size="sm"
            variant="outline"
            onClick={onAdd}
          >
            <Camera className="h-4 w-4 mr-1" />
            Add
          </Button>
        )}
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-2 gap-3">
        {photos.map((photo, index) => (
          <div
            key={index}
            className="relative group aspect-square rounded-lg overflow-hidden bg-muted border"
          >
            {/* Photo */}
            <img
              src={photo.preview}
              alt={`Complaint photo ${index + 1}`}
              className="w-full h-full object-cover"
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="absolute top-2 right-2">
                <Button
                  size="icon"
                  variant="destructive"
                  onClick={() => onRemove(index)}
                  className="h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-2 space-y-1">
                {/* GPS Badge */}
                {photo.location && (
                  <Badge variant="success" className="text-xs">
                    <MapPin className="h-3 w-3 mr-1" />
                    GPS
                  </Badge>
                )}

                {/* Size */}
                <p className="text-xs text-white">
                  {formatFileSize(photo.size)}
                </p>
              </div>
            </div>

            {/* GPS Indicator */}
            {photo.location && (
              <div className="absolute top-2 left-2">
                <Badge variant="success" className="text-xs">
                  <MapPin className="h-3 w-3" />
                </Badge>
              </div>
            )}
          </div>
        ))}

        {/* Add Button */}
        {canAddMore && onAdd && (
          <button
            onClick={onAdd}
            className="aspect-square rounded-lg border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 hover:bg-primary/5 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-primary"
          >
            <Camera className="h-8 w-8" />
            <span className="text-sm font-medium">Add Photo</span>
          </button>
        )}
      </div>

      {/* Location Summary */}
      {photos.length > 0 && (
        <div className="text-xs text-muted-foreground space-y-1">
          {photos.filter(p => p.location).length > 0 ? (
            <p className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {photos.filter(p => p.location).length} photo(s) with GPS location
            </p>
          ) : (
            <p className="text-yellow-600 dark:text-yellow-500">
              No GPS data in photos. Location will be set manually.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
