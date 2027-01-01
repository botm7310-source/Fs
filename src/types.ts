export type Category =
  | "الكل" | "سيارات" | "موبايلات" | "إلكترونيات"
  | "عقارات" | "أثاث" | "ملابس" | "أخرى";

export type Listing = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  price_iqd: number;
  category: string;
  city: string;
  image_urls: string[];
  created_at: string;
  profiles?: { display_name: string | null; phone: string | null } | null;
};

export type Profile = {
  id: string;
  display_name: string | null;
  phone: string | null;
  city: string | null;
};
