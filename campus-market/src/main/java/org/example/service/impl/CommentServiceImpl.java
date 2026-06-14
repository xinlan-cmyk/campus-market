package org.example.service.impl;

import org.example.entity.Comment;
import org.example.entity.Goods;
import org.example.mapper.CommentMapper;
import org.example.service.CommentService;
import org.example.service.GoodsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CommentServiceImpl implements CommentService {
    @Autowired
    private CommentMapper commentMapper;

    @Autowired
    private GoodsService goodsService;

    @Override
    public boolean addComment(Long goodsId, Long userId, String content) {
        Comment comment = new Comment();
        comment.setGoodsId(goodsId);
        comment.setUserId(userId);
        comment.setContent(content);
        comment.setCreateTime(LocalDateTime.now());

        return commentMapper.insert(comment) > 0;
    }

    @Override
    public List<Comment> getCommentsByGoodsId(Long goodsId) {
        return commentMapper.selectByGoodsId(goodsId);
    }

    @Override
    public boolean deleteComment(Long commentId, Long userId) {
        // 先查询评论信息
        Comment comment = commentMapper.selectById(commentId);
        if (comment == null) {
            return false;
        }

        // 情况1：用户是评论的作者，可以删除自己的评论
        if (comment.getUserId().equals(userId)) {
            return commentMapper.deleteById(commentId) > 0;
        }

        // 情况2：用户是商品的主人，可以删除自己商品下的任何评论
        Goods goods = goodsService.detail(comment.getGoodsId());
        if (goods != null && goods.getUserId().equals(userId)) {
            return commentMapper.deleteById(commentId) > 0;
        }

        // 无权删除
        return false;
    }
}