import { toast } from "./toast.js";

// Opens the phone's share sheet, or copies the link where there isn't one
export const shareLink = async (title, url) => {
  try {
    if (navigator.share) return await navigator.share({ title, url });
    await navigator.clipboard.writeText(url);
    toast("Link copied");
  } catch (error) {
    if (error.name !== "AbortError") toast("The link could not be copied", "bad");
  }
};
