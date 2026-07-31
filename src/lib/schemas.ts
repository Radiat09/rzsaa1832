import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email({ message: "Enter a valid email address" }).max(255),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }).max(72),
});
export type LoginInput = z.infer<typeof loginSchema>;

const currentYear = new Date().getFullYear();

export const registrationSchema = z
  .object({
    fullName: z.string().trim().min(3, "Full name is required").max(100),
    email: z.string().trim().email("Enter a valid email address").max(255),
    phone: z
      .string()
      .trim()
      .regex(/^01[3-9]\d{8}$/, "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)"),
    sscBatch: z
      .number({ invalid_type_error: "Select your SSC year" })
      .int()
      .min(1940, "SSC year looks too early")
      .max(currentYear, "SSC year cannot be in the future"),
    profession: z.string().trim().min(2, "Profession is required").max(80),
    organization: z.string().trim().max(120).optional().or(z.literal("")),
    location: z.string().trim().min(2, "Location is required").max(120),
    directoryVisible: z.boolean(),
    password: z.string().min(8, "Password must be at least 8 characters").max(72),
    confirmPassword: z.string(),
    documentName: z.string().min(1, "Upload a document proving you studied at RZS"),
    agreeTerms: z.literal(true, {
      errorMap: () => ({ message: "You must accept the association constitution" }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type RegistrationInput = z.infer<typeof registrationSchema>;

export const profileSchema = z.object({
  fullName: z.string().trim().min(3, "Full name is required").max(100),
  phone: z.string().trim().regex(/^01[3-9]\d{8}$/, "Enter a valid mobile number"),
  profession: z.string().trim().min(2, "Profession is required").max(80),
  organization: z.string().trim().max(120).optional().or(z.literal("")),
  location: z.string().trim().min(2, "Location is required").max(120),
  bio: z.string().trim().max(500, "Keep your bio under 500 characters").optional().or(z.literal("")),
  directoryVisible: z.boolean(),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const candidacySchema = z.object({
  positionId: z.string().min(1, "Choose a position"),
  manifesto: z
    .string()
    .trim()
    .min(120, "Your manifesto should be at least 120 characters")
    .max(2500, "Keep your manifesto under 2500 characters"),
  photoName: z.string().min(1, "Upload a portrait photo"),
  confirmFee: z.literal(true, {
    errorMap: () => ({ message: "Confirm you will pay the nomination fee" }),
  }),
});
export type CandidacyInput = z.infer<typeof candidacySchema>;

export const ballotSchema = z.object({
  selections: z.record(z.string().min(1)),
  confirm: z.literal(true, {
    errorMap: () => ({ message: "Confirm your ballot before submitting" }),
  }),
});

export const postSchema = z.object({
  body: z.string().trim().min(5, "Write at least a few words").max(2000, "Max 2000 characters"),
  category: z.enum(["general", "memories", "help", "announcement", "career"]),
  isAnonymous: z.boolean(),
});
export type PostInput = z.infer<typeof postSchema>;

export const commentSchema = z.object({
  body: z.string().trim().min(2, "Comment is too short").max(600),
  isAnonymous: z.boolean(),
});

export const donationSchema = z.object({
  amount: z
    .number({ invalid_type_error: "Enter an amount" })
    .min(100, "Minimum donation is BDT 100")
    .max(10_000_000, "Please contact the treasurer for gifts this large"),
  anonymous: z.boolean(),
  message: z.string().trim().max(300).optional().or(z.literal("")),
});
export type DonationInput = z.infer<typeof donationSchema>;

export const expenseSchema = z.object({
  date: z.string().min(1, "Pick a date"),
  category: z.string().trim().min(2, "Category is required").max(60),
  description: z.string().trim().min(5, "Describe the expense").max(200),
  amount: z.number({ invalid_type_error: "Enter an amount" }).min(1, "Amount must be positive"),
  receiptName: z.string().min(1, "Attach a receipt file"),
});
export type ExpenseInput = z.infer<typeof expenseSchema>;

export const electionSchema = z.object({
  title: z.string().trim().min(5, "Give the election a title").max(120),
  nominationOpensAt: z.string().min(1, "Required"),
  nominationClosesAt: z.string().min(1, "Required"),
  votingOpensAt: z.string().min(1, "Required"),
  votingClosesAt: z.string().min(1, "Required"),
});
export type ElectionInput = z.infer<typeof electionSchema>;

export const jobSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(120),
  company: z.string().trim().min(2, "Organisation is required").max(120),
  location: z.string().trim().min(2, "Location is required").max(120),
  type: z.enum(["full_time", "part_time", "internship", "mentorship"]),
  description: z.string().trim().min(30, "Add a short description").max(2000),
  applyUrl: z.string().trim().url("Enter a valid URL").optional().or(z.literal("")),
});
export type JobInput = z.infer<typeof jobSchema>;

export const contentSchema = z.object({
  title: z.string().trim().min(4, "Title is required").max(140),
  body: z.string().trim().min(20, "Add some content").max(8000),
  publishAt: z.string().min(1, "Pick a publish date"),
});
