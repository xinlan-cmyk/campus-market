package org.example.service;

import org.example.entity.Comment;

import java.util.List;

public interface CommentService {
    // 添加评论
    boolean addComment(Long goodsId, Long userId, String content);

    // 根据商品ID获取评论列表
    List<Comment> getCommentsByGoodsId(Long goodsId);

    // 删除评论（支持两种情况：1. 删除自己的评论 2. 删除自己商品下的任何评论）
    boolean deleteComment(Long commentId, Long userId);
}
