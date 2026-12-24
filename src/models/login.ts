import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().trim().min(1, "Isi email atau username."),
    password: z.string().min(1, "Isi kata sandi.").min(8, "Kata sandi minimal 8 karakter."),
    remember: z.boolean(),
});

export type LoginSchema = z.infer<typeof loginSchema>;
