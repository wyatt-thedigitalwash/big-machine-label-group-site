export type SocialName = "instagram" | "youtube" | "tiktok" | "x" | "facebook" | "linkedin";

export interface SocialLink {
  name: SocialName;
  label: string;
  href: string;
}

/** Big Machine Records label accounts, shown in the header menu and footer. */
export const labelSocials: SocialLink[] = [
  { name: "instagram", label: "Instagram", href: "https://www.instagram.com/bigmachine/" },
  { name: "youtube", label: "YouTube", href: "https://www.youtube.com/@BigMachine" },
  { name: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@bigmachine" },
  { name: "x", label: "X", href: "https://x.com/BigMachine" },
  { name: "facebook", label: "Facebook", href: "https://www.facebook.com/profile.php?id=61572109297818" },
  { name: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/bigmachinerecords/" },
];
