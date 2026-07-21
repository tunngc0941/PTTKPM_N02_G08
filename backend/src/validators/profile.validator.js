const { z } = require('zod');

const updateProfileSchema = z.object({
  bio: z.string().nullable().optional(),
  mssv: z.string().nullable().optional(),
  avatar: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  major_id: z.number().int().positive().nullable().optional(),
  skills: z.array(z.number().int().positive()).nullable().optional()
});

module.exports = {
  updateProfileSchema
};
