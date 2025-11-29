"use client";

import React, { useState } from "react";
import { upload } from "@vercel/blob/client";
import { toast } from "sonner";
import { X, Upload as UploadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { deleteBlob } from "@/lib/blob-utils";

interface LogoUploaderProps {
  value?: string | null;
  onChange: (url: string | null) => void;
  disabled?: boolean;
}

export function LogoUploader({ value, onChange, disabled }: LogoUploaderProps) {
  const [preview, setPreview] = useState<string | null>(value || null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = async (file: File) => {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    try {
      setIsUploading(true);

      // Delete existing blob if exists
      if (value) {
        await deleteBlob(value);
      }

      // Upload new file
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
      });

      setPreview(blob.url);
      onChange(blob.url);
      toast.success("Logo uploaded successfully");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to upload logo"
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = async () => {
    if (value) {
      await deleteBlob(value);
    }
    setPreview(null);
    onChange(null);
    toast.success("Logo removed");
  };

  return (
    <div className="space-y-4">
      <label
        htmlFor="logo-upload"
        className={`group relative flex h-48 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-all ${
          dragActive
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
        } ${disabled || isUploading ? "pointer-events-none opacity-60" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragActive(true);
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragActive(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragActive(false);

          const file = e.dataTransfer?.files?.[0];
          if (file) {
            handleFileChange(file);
          }
        }}
      >
        {preview ? (
          <div className="relative h-full w-full p-4">
            <Image
              src={preview}
              alt="Logo preview"
              fill
              className="object-contain"
            />
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2"
              onClick={(e) => {
                e.preventDefault();
                handleRemove();
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-6">
            <UploadIcon className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-sm font-medium mb-1">
              {isUploading ? "Uploading..." : "Drop your logo here"}
            </p>
            <p className="text-xs text-muted-foreground">
              or click to browse (max 5MB)
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              PNG, JPG, WEBP, or SVG
            </p>
          </div>
        )}

        <input
          id="logo-upload"
          name="logo"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/svg+xml"
          className="sr-only"
          disabled={disabled || isUploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              handleFileChange(file);
            }
          }}
        />
      </label>
    </div>
  );
}
