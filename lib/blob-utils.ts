import { del } from "@vercel/blob";

/**
 * Delete a blob file from Vercel Blob storage
 * @param url - The blob URL to delete
 * @returns Promise that resolves when deletion is complete
 */
export async function deleteBlob(url: string): Promise<void> {
  if (!url) return;

  try {
    await del(url);
    console.log("Blob deleted successfully:", url);
  } catch (error) {
    console.error("Failed to delete blob:", error);
    // Don't throw - allow operation to continue even if deletion fails
  }
}

/**
 * Extract blob pathname from URL for display purposes
 */
export function getBlobFilename(url: string): string {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    return pathname.split("/").pop() || "file";
  } catch {
    return "file";
  }
}
