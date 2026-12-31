import { z } from 'zod';

/**
 * Zod schema for Parent Registration based on Identity Service API contract (/api/v1/auth/register)
 */
export const parentRegisterSchema = z.object({
  first_name: z
    .string()
    .trim()
    .min(1, { message: 'Nama depan wajib diisi.' }),
  last_name: z
    .string()
    .trim()
    .min(1, { message: 'Nama belakang wajib diisi.' }),
  email: z
    .string()
    .trim()
    .min(1, { message: 'Alamat email wajib diisi.' })
    .email({ message: 'Masukkan alamat email yang valid.' }),
  password: z
    .string()
    .min(1, { message: 'Password wajib diisi.' })
    .min(6, { message: 'Password minimal 6 karakter.' }),
  phone: z
    .string()
    .trim()
    .optional(),
  is_parent: z
    .boolean()
    .default(true),
});

export type ParentRegisterFormValues = z.infer<typeof parentRegisterSchema>;

/**
 * Zod schema for Tenant Registration based on Identity Service API contract (/api/v1/tenants/register)
 */
export const tenantRegisterSchema = z.object({
  first_name: z
    .string()
    .trim()
    .min(1, { message: 'Nama depan wajib diisi.' }),
  last_name: z
    .string()
    .trim()
    .min(1, { message: 'Nama belakang wajib diisi.' }),
  email: z
    .string()
    .trim()
    .min(1, { message: 'Alamat email wajib diisi.' })
    .email({ message: 'Masukkan alamat email yang valid.' }),
  password: z
    .string()
    .min(1, { message: 'Password wajib diisi.' })
    .min(6, { message: 'Password minimal 6 karakter.' }),
  phone: z
    .string()
    .trim()
    .optional(),
  tenant_name: z
    .string()
    .trim()
    .min(1, { message: 'Nama lembaga wajib diisi.' }),
  tenant_address: z
    .string()
    .trim()
    .optional(),
  tenant_phone: z
    .string()
    .trim()
    .optional(),
});

export type TenantRegisterFormValues = z.infer<typeof tenantRegisterSchema>;
