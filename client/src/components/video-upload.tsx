import { useState, useCallback } from "react";
import { Upload, Video, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";

interface VideoUploadProps {
  onUpload: (file: File) => Promise<void>;
  isUploading?: boolean;
  uploadProgress?: number;
  className?: string;
}

export function VideoUpload({
  onUpload,
  isUploading = false,
  uploadProgress = 0,
  className = "",
}: VideoUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadComplete, setUploadComplete] = useState(false);

  const validateFile = (file: File): boolean => {
    const validTypes = ["video/mp4", "video/webm", "video/quicktime", "video/x-msvideo"];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a valid video file (MP4, WebM, MOV, or AVI)");
      return false;
    }
    const maxSize = 500 * 1024 * 1024;
    if (file.size > maxSize) {
      setError("File size must be less than 500MB");
      return false;
    }
    setError(null);
    return true;
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        setUploadComplete(false);
      }
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        setUploadComplete(false);
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    try {
      await onUpload(selectedFile);
      setUploadComplete(true);
    } catch (err) {
      setError("Upload failed. Please try again.");
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setError(null);
    setUploadComplete(false);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Card className={`p-6 ${className}`} data-testid="video-upload-zone">
      {!selectedFile ? (
        <div
          className={`relative rounded-md border-2 border-dashed transition-all duration-200 ${
            dragActive
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-muted-foreground/50"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept="video/*"
            onChange={handleChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            data-testid="input-video-file"
          />
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Upload className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mb-2 font-display text-lg font-semibold">
              Drop your match video here
            </h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              or click to browse from your device
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-md bg-muted px-2 py-1">MP4</span>
              <span className="rounded-md bg-muted px-2 py-1">WebM</span>
              <span className="rounded-md bg-muted px-2 py-1">MOV</span>
              <span className="rounded-md bg-muted px-2 py-1">AVI</span>
              <span className="text-muted-foreground/70">• Max 500MB</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-md bg-muted">
              <Video className="h-7 w-7 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium" data-testid="text-filename">
                    {selectedFile.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
                {!isUploading && !uploadComplete && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={clearSelection}
                    data-testid="button-clear-file"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          {isUploading && (
            <div className="space-y-2">
              <Progress value={uploadProgress} className="h-2" />
              <p className="text-sm text-muted-foreground text-center">
                Uploading... {uploadProgress}%
              </p>
            </div>
          )}

          {uploadComplete && (
            <div className="flex items-center gap-2 rounded-md bg-primary/10 p-3 text-primary">
              <CheckCircle2 className="h-5 w-5" />
              <span className="text-sm font-medium">Upload complete! Starting analysis...</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {!isUploading && !uploadComplete && (
            <Button
              onClick={handleUpload}
              className="w-full"
              data-testid="button-upload-video"
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload & Analyze
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
