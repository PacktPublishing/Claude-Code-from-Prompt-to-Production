import { z } from "zod";

export const createCommentSchema = z.object({
  content: z.string().min(1, "Content is required").max(1000),
});

export const updateCommentSchema = z.object({
  content: z.string().min(1).max(1000).optional(),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>;

export interface Comment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}
