import { z } from "zod";

const createIssueSchema = z.object({
  title: z.string().trim().min(1),
  equipment: z.string().trim().min(1),
  priority: z.enum(["high", "medium", "low"]),
  type: z.enum(["hydraulic", "electrical", "mechanical"]),
  status: z.enum(["open", "in progress", "resolved"]),
  notes: z.string().trim().max(300).optional(),
});

export default createIssueSchema;
