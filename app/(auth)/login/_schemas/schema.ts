import { z } from 'zod';

/**
 * Zod schema for login form validation
 */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { message: 'Alamat email wajib diisi.' })
    .email({ message: 'Masukkan alamat email yang valid.' }),
  password: z
    .string()
    .min(1, { message: 'Password wajib diisi.' })
    .min(6, { message: 'Password minimal 6 karakter.' }),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
