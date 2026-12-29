import { z } from "zod";



const createIssueSchema = z.object({
  
  title: z.string().trim().min(1),
  equipment: z.string().trim().min(1),
  priority: z.enum(["high", "medium", "low"]),
  type: z.enum(["hydraulic", "electrical", "mechanical"]),
  status: z.enum(["open", "in progress", "resolved"]),
  notes: z.string().trim().max(300).optional(),

}).strict();

export default createIssueSchema;

export const updateIssueSchema = createIssueSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0);

export const issueIdSchema = z.uuid();


