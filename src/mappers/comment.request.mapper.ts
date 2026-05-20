import { Request } from 'express';
import { CreateCommentData, CommentQuery } from '../services/comments.service.js';

const getValidated = (req: Request) => ({
  params: req.validatedData?.params ?? {},
  body: req.validatedData?.body ?? {},
  query: req.validatedData?.query ?? {},
});

export interface CreateCommentRequest {
  taskId: number;
  userId: number;
  userRole: string;
  data: CreateCommentData;
}

export interface GetCommentsRequest {
  taskId: number;
  userId: number;
  userRole: string;
  query: CommentQuery;
}

export interface DeleteCommentRequest {
  commentId: number;
  userId: number;
  userRole: string;
}

export const mapCreateCommentRequest = (req: Request): CreateCommentRequest => {
  const { params, body } = getValidated(req);
  return {
    taskId: params.taskId,
    userId: req.user!.id,
    userRole: req.user!.role,
    data: body as CreateCommentData,
  };
};

export const mapGetCommentsRequest = (req: Request): GetCommentsRequest => {
  const { params, query } = getValidated(req);
  return {
    taskId: params.taskId,
    userId: req.user!.id,
    userRole: req.user!.role,
    query: query as CommentQuery,
  };
};

export const mapDeleteCommentRequest = (req: Request): DeleteCommentRequest => {
  const { params } = getValidated(req);
  return {
    commentId: params.id,
    userId: req.user!.id,
    userRole: req.user!.role,
  };
};
