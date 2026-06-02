import { z } from 'zod';

export const BasicInfoSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100, "Title is too long"),
  subtitle: z.string().max(200, "Subtitle is too long").optional(),
  description: z.string().min(10, "Description is too short"),
  category: z.string().min(1, "Please select a category"),
  level: z.string().min(1, "Please select a level"),
  language: z.string().min(1, "Please select a language"),
  coverImage: z.string().optional(),
  whatYoullLearn: z.array(z.string()).max(15, "Maximum 15 items allowed").default([]),
  requirements: z.array(z.string()).max(15, "Maximum 15 items allowed").default([]),
  tutorBio: z.string().optional(),
});

export const PricingSchema = z.object({
  isPaid: z.boolean(),
  price: z.number().min(0, "Price cannot be negative"),
  discount: z.number().min(0).max(100, "Discount must be between 0 and 100").optional(),
});

export const SettingsSchema = z.object({
  allowQA: z.boolean().default(true),
  enableForum: z.boolean().default(true),
  allowDownloads: z.boolean().default(true),
  dripFeed: z.boolean().default(false),
  autoCaptions: z.boolean().default(false),
  certificateEnabled: z.boolean().default(true),
  examPassMark: z.number().min(0).max(100).default(70),
});

export const LessonSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Lesson title is required"),
  type: z.enum(['VIDEO', 'READING', 'QUIZ']),
  duration: z.string().optional(),
  url: z.string().optional(),
  content: z.string().optional(),
});

export const SectionSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Section title is required"),
  lessons: z.array(LessonSchema),
});

export const CoursePublishSchema = z.object({
  meta: BasicInfoSchema,
  pricing: PricingSchema,
  settings: SettingsSchema,
  sections: z.array(SectionSchema).min(1, "Course must have at least one section"),
}).refine(data => {
  // Ensure all sections have at least one lesson
  return data.sections.every(section => section.lessons.length > 0);
}, {
  message: "All sections must contain at least one lesson",
  path: ["sections"]
});

export type BasicInfoFormValues = z.infer<typeof BasicInfoSchema>;
export type PricingFormValues = z.infer<typeof PricingSchema>;
export type SettingsFormValues = z.infer<typeof SettingsSchema>;
export type CoursePublishFormValues = z.infer<typeof CoursePublishSchema>;
