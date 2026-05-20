import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { commentService } from '../services/comments.service.js';
import {
  mapCreateCommentRequest,
  mapGetCommentsRequest,
  mapDeleteCommentRequest,
} from '../mappers/comment.request.mapper.js';

export const createComment = asyncHandler(async (req: Request, res: Response) => {
  const dto = mapCreateCommentRequest(req);
  const comment = await commentService.createComment(
    dto.taskId,
    dto.userId,
    dto.userRole,
    dto.data,
  );
  res.status(201).json({ success: true, data: comment });
});

export const getComments = asyncHandler(async (req: Request, res: Response) => {
  const dto = mapGetCommentsRequest(req);
  const comments = await commentService.getComments(
    dto.taskId,
    dto.userId,
    dto.userRole,
    dto.query,
  );
  res.json({ success: true, data: comments });
});

export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
  const dto = mapDeleteCommentRequest(req);
  await commentService.deleteComment(dto.commentId, dto.userId, dto.userRole);
  res.json({ success: true, message: 'Comment deleted' });
});
