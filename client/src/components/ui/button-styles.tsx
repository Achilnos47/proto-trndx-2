import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// TrndX Brand-Consistent Button Variants
export const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        // Primary: Vibrant Pink (#ff5a5f) - Main actions
        default: "bg-[#ff5a5f] text-white hover:bg-[#ff5a5f]/90 active:bg-[#ff5a5f]/80 shadow-md hover:shadow-lg",
        
        // Secondary: Mint Accent (#d1f4e0) - Secondary actions
        secondary: "bg-[#d1f4e0] text-[#1a1e3f] hover:bg-[#d1f4e0]/80 active:bg-[#d1f4e0]/70",
        
        // Outline: Navy outline - Tertiary actions
        outline: "border-2 border-[#1a1e3f] text-[#1a1e3f] hover:bg-[#1a1e3f] hover:text-white dark:border-[#d1f4e0] dark:text-[#d1f4e0] dark:hover:bg-[#d1f4e0] dark:hover:text-[#1a1e3f]",
        
        // Ghost: Subtle interactions
        ghost: "hover:bg-[#f9f9f6] hover:text-[#1a1e3f] dark:hover:bg-[#1a1e3f]/20 dark:hover:text-[#d1f4e0]",
        
        // Destructive: Error/delete actions
        destructive: "bg-red-500 text-white hover:bg-red-600 active:bg-red-700 shadow-md hover:shadow-lg",
        
        // Link: Text-only actions
        link: "text-[#ff5a5f] underline-offset-4 hover:underline hover:text-[#ff5a5f]/80",
        
        // Success: Positive actions
        success: "bg-green-500 text-white hover:bg-green-600 active:bg-green-700 shadow-md",
        
        // Warning: Caution actions
        warning: "bg-amber-500 text-white hover:bg-amber-600 active:bg-amber-700 shadow-md"
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        xl: "h-12 rounded-lg px-10 text-base",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
        "icon-lg": "h-12 w-12"
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

// Enhanced Button Props with Brand Consistency
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

// Button State Classes for Consistent Interactions
export const buttonStateClasses = {
  loading: "opacity-75 cursor-not-allowed animate-pulse",
  disabled: "opacity-50 cursor-not-allowed",
  active: "scale-95 transform",
  focus: "ring-2 ring-[#ff5a5f] ring-offset-2 ring-offset-background"
};

// Accessibility Classes
export const accessibilityClasses = {
  focusVisible: "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a5f] focus-visible:ring-offset-2",
  ariaLabel: "aria-label",
  ariaDescribedBy: "aria-describedby"
};

// Mobile Touch Target Guidelines (44x44px minimum)
export const touchTargetClasses = {
  mobile: "min-h-[44px] min-w-[44px] touch-manipulation",
  desktop: "hover:scale-105 active:scale-95 transition-transform"
};

// Brand Color Utilities
export const brandColors = {
  navy: "#1a1e3f",
  vibrantPink: "#ff5a5f", 
  brightMint: "#d1f4e0",
  lightBackground: "#f9f9f6",
  neutralGray: "#626c76"
};

// Helper function to combine button classes with brand consistency
export function getButtonClasses(
  variant: keyof typeof buttonVariants.variants.variant = "default",
  size: keyof typeof buttonVariants.variants.size = "default",
  loading = false,
  disabled = false,
  className?: string
) {
  return cn(
    buttonVariants({ variant, size }),
    loading && buttonStateClasses.loading,
    disabled && buttonStateClasses.disabled,
    accessibilityClasses.focusVisible,
    touchTargetClasses.mobile,
    className
  );
}