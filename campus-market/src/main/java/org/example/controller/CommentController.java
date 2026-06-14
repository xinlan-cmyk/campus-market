package org.example.controller;


import org.example.service.CommentService;
import org.example.utils.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/comment")
public class CommentController {
    @Autowired
    private CommentService commentService;

    @PostMapping("/add")
    public Result<?> addComment(@RequestBody Map<String, Object> params) {
        Long goodsId = ((Number) params.get("goodsId")).longValue();
        Long userId = ((Number) params.get("userId")).longValue();
        String content = (String) params.get("content");

        boolean success = commentService.addComment(goodsId, userId, content);
        return success ? Result.success("评论成功") : Result.error("评论失败");
    }

    @GetMapping("/list/{goodsId}")
    public Result<?> getComments(@PathVariable Long goodsId) {
        return Result.success(commentService.getCommentsByGoodsId(goodsId));
    }

    @DeleteMapping("/delete")
    public Result<?> deleteComment(@RequestParam Long commentId, @RequestParam Long userId) {
        boolean success = commentService.deleteComment(commentId, userId);
        return success ? Result.success("删除成功") : Result.error("删除失败，您无权删除此评论");
    }
}
