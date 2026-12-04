import { z } from "zod";
import { BOOKING_STATUSES, PRODUCT_CATEGORIES } from "@/lib/data/business-defaults";

export const indianMobileRegex = /^[6-9][0-9]{9}$/;

export const indianMobileSchema = z
  .string()
  .trim()
  .transform((val) => {
    const digits = val.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
    return digits;
  })
  .refine((val) => indianMobileRegex.test(val), {
    message: "Enter a valid 10-digit Indian mobile number starting with 6-9.",
  });

export const optionalIndianMobileSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .transform((val) => {
    if (!val) return "";
    const digits = val.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
    return digits;
  })
  .refine((val) => val === "" || indianMobileRegex.test(val), {
    message: "Enter a valid 10-digit Indian mobile number starting with 6-9.",
  });

export const bookingSchema = z
  .object({
    full_name: z.string().trim().min(2, "Full name is required (min 2 characters).").max(120),
    mobile: indianMobileSchema,
    alternate_phone: optionalIndianMobileSchema,
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .optional()
      .or(z.literal("")),
    service_type: z.enum(["home_service", "shop_visit"]),
    address: z.string().trim().max(400).optional().or(z.literal("")),
    area_city: z.string().trim().max(120).optional().or(z.literal("")),
    service_id: z.string().trim().optional().or(z.literal("")),
    service_name: z.string().trim().min(2, "Please select a service.").max(120),
    tv_brand: z.string().trim().min(1, "TV or device brand is required.").max(80),
    tv_model: z.string().trim().max(80).optional().or(z.literal("")),
    problem_description: z
      .string()
      .trim()
      .min(5, "Please describe the problem (min 5 characters).")
      .max(1500),
    preferred_date: z.string().trim().optional().or(z.literal("")),
    time_slot: z.string().trim().max(80).optional().or(z.literal("")),
    idempotency_key: z.string().uuid("Invalid booking request key."),
    website: z.string().max(0).optional().or(z.literal("")), // honeypot
  })
  .superRefine((data, ctx) => {
    if (data.service_type === "home_service" && (!data.address || data.address.trim().length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["address"],
        message: "Full address is required for home service visits.",
      });
    }
  });

export const reviewSchema = z.object({
  author_name: z.string().trim().min(2, "Name is required.").max(80),
  rating: z.coerce.number().int().min(1, "Select 1 to 5 stars.").max(5),
  comment: z.string().trim().min(5, "Please write at least 5 characters.").max(1000),
  service_name: z.string().trim().max(120).optional().or(z.literal("")),
  website: z.string().max(0).optional().or(z.literal("")), // honeypot
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Your name is required.").max(100),
  phone: indianMobileSchema,
  email: z.string().trim().email("Enter a valid email.").optional().or(z.literal("")),
  message: z.string().trim().min(5, "Please enter a message (min 5 characters).").max(1500),
  website: z.string().max(0).optional().or(z.literal("")), // honeypot
});

export const enquirySchema = z.object({
  product_id: z.string().uuid().optional().nullable(),
  product_name: z.string().trim().min(1).max(160),
  category: z.string().trim().max(80).optional().nullable(),
});

export const signupSchema = z
  .object({
    full_name: z.string().trim().min(2, "Full name is required.").max(120),
    mobile: indianMobileSchema,
    email: z.string().trim().email("Valid email address is required."),
    password: z.string().min(8, "Password must be at least 8 characters.").max(128),
    confirm_password: z.string().min(8, "Please confirm your password.").max(128),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match.",
    path: ["confirm_password"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required.").max(120),
  mobile: indianMobileSchema,
  address: z.string().trim().max(400).optional().or(z.literal("")),
  area_city: z.string().trim().max(120).optional().or(z.literal("")),
});

export const adminBookingUpdateSchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  assigned_technician: z.string().trim().max(120).optional().nullable(),
  internal_notes: z.string().trim().max(2000).optional().nullable(),
  preferred_date: z.string().trim().optional().nullable(),
  time_slot: z.string().trim().max(80).optional().nullable(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(160),
  category: z.enum(PRODUCT_CATEGORIES as [string, ...string[]]),
  description: z.string().trim().min(5, "Description is required.").max(1500),
  price: z
    .union([z.coerce.number().nonnegative(), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
  availability: z.enum([
    "Available at store",
    "Limited stock",
    "Order on request",
    "Out of stock",
  ]),
  image_url: z.string().trim().url().optional().nullable().or(z.literal("")),
  is_active: z.boolean().default(true),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "Service name is required.").max(120),
  slug: z.string().trim().min(2).max(120).optional(),
  icon_name: z.string().trim().min(1).max(40).default("Tv"),
  description: z.string().trim().min(5).max(500),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
  image_url: z.string().trim().url().optional().nullable().or(z.literal("")),
});
