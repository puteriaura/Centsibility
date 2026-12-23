import { useState, useCallback, useRef } from "react";
import Cropper, { Area } from "react-easy-crop";
import imageCompression from "browser-image-compression";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);
const MAX_RAW_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_CROPPED_BYTES = 2 * 1024 * 1024;

export function validateAvatarFile(file: Pick<File, "type" | "size" | "name">): string | null {
  const mime = (file.type || "").toLowerCase();
  if (!ALLOWED_IMAGE_TYPES.has(mime)) {
    return "Please choose a JPG, PNG, or WebP image.";
  }
  if (file.size <= 0) {
    return "This image file is empty. Please choose another photo.";
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    return "Image is too large. Choose a photo under 15 MB.";
  }
  return null;
}

export function dataUrlToFile(dataUrl: string, filenameBase = "avatar"): File {
  const match = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    throw new Error("Please choose a JPG, PNG, or WebP image.");
  }
  const mime = match[1];
  const ext = mime === "image/jpeg" ? "jpg" : mime === "image/png" ? "png" : "webp";
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  if (bytes.byteLength > MAX_CROPPED_BYTES) {
    throw new Error("Photo is still over 2 MB after cropping. Try another image.");
  }
  return new File([bytes], `${filenameBase}.${ext}`, { type: mime });
}

// Utility function to get cropped image as Base64 string
const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (error) => reject(error));
    image.setAttribute("crossOrigin", "anonymous");
    image.src = url;
  });

async function getCroppedImg(imageSrc: string, pixelCrop: Area, outputSize = 512): Promise<string> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Could not prepare the image crop.");
  }

  canvas.width = outputSize;
  canvas.height = outputSize;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    outputSize,
    outputSize,
  );

  const webp = canvas.toDataURL("image/webp", 0.9);
  if (webp.startsWith("data:image/webp;base64,")) {
    return webp;
  }
  return canvas.toDataURL("image/jpeg", 0.9);
}

export function ImageUploadCrop({
  onSave,
  onCancel,
  busy,
}: {
  onSave: (base64: string) => Promise<void>;
  onCancel: () => void;
  busy: boolean;
}) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validationError = validateAvatarFile(file);
    if (validationError) {
      setErrorMsg(validationError);
      toast.error(validationError);
      return;
    }

    setErrorMsg(null);
    try {
      const compressedFile = await imageCompression(file, {
        maxSizeMB: 1,
        maxWidthOrHeight: 1024,
        useWebWorker: false,
      });
      const imageDataUrl = await imageCompression.getDataUrlFromFile(compressedFile);
      setImageSrc(imageDataUrl);
    } catch {
      const msg = "Could not open this image. Try a different JPG, PNG, or WebP photo.";
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    setErrorMsg(null);
    try {
      const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels, 512);
      await onSave(croppedImage);
    } catch (e: unknown) {
      const msg = e instanceof Error && e.message ? e.message : "Could not save this picture. Try another photo.";
      setErrorMsg(msg);
    }
  };

  if (!imageSrc) {
    return (
      <Card variant="soft" className="p-6 text-center space-y-3 border border-[var(--border)]">
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          Select a JPG, PNG, or WebP image for your profile avatar.
        </p>
        {errorMsg && (
          <p role="alert" className="text-xs font-semibold text-[var(--neg)] m-0">
            {errorMsg}
          </p>
        )}
        <div className="flex items-center justify-center gap-2 pt-1">
          <Button type="button" variant="primary" size="sm" onClick={() => fileInputRef.current?.click()}>
            Choose Image
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          style={{ display: "none" }}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div style={{ position: "relative", width: "100%", height: "240px", borderRadius: "16px", overflow: "hidden", border: "1px solid var(--border)" }}>
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onCropComplete={onCropComplete}
          onZoomChange={setZoom}
        />
      </div>

      {errorMsg && (
        <p role="alert" className="text-xs font-semibold text-[var(--neg)] m-0">
          {errorMsg}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="avatar-crop-zoom" className="text-xs font-semibold text-[var(--ink)] block">Zoom Level</label>
        <input
          id="avatar-crop-zoom"
          type="range"
          value={zoom}
          min={1}
          max={3}
          step={0.1}
          aria-label="Zoom"
          onChange={(e) => setZoom(Number(e.target.value))}
          className="w-full accent-[var(--primary)]"
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
        <Button type="button" variant="secondary" size="sm" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button type="button" variant="primary" size="sm" onClick={handleSave} disabled={busy} loading={busy}>
          {busy ? "Saving..." : "Save Picture"}
        </Button>
      </div>
    </div>
  );
}

