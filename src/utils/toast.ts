"use client";

import { toast } from "sonner";

export const showSuccess = (message: string) => {
  toast.success(message);
};

export const showError = (message: string) => {
  toast.error(message);
};

export const showLoading = (message: string) => {
  return toast.loading(message);
};

export const dismissToast = (toastId: string | number) => {
  toast.dismiss(toastId);
};

// Android-specific toast for storage issues
export const showAndroidStorageError = () => {
  toast.error(
    "Storage issue detected. Your data might not be saved properly on this device. Please try again or contact support.",
    {
      duration: 5000,
      action: {
        label: "Learn more",
        onClick: () => window.open("https://support.example.com/storage-issues", "_blank")
      }
    }
  );
};