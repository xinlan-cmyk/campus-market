package org.example.controller;

import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.example.entity.ChatMessage;
import org.example.entity.ChatSession;
import org.example.service.ChatService;
import org.example.utils.JwtUtil;
import org.example.utils.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 聊天控制器
 */
@RestController
@RequestMapping("/chat")
public class ChatController {

    @Autowired
    private ChatService chatService;

    /**
     * 获取聊天历史
     * GET /chat/history?senderId={senderId}&receiverId={receiverId}&goodsId={goodsId}
     */
    @GetMapping("/history")
    public Result<?> getChatHistory(
            @RequestParam Long senderId,
            @RequestParam Long receiverId,
            @RequestParam Long goodsId) {

        List<ChatMessage> history = chatService.getChatHistory(senderId, receiverId, goodsId);
        return Result.success(history);
    }

    /**
     * 发送消息
     * POST /chat/send
     */
    @PostMapping("/send")
    public Result<?> sendMessage(
            @RequestBody Map<String, Object> data,
            HttpServletRequest request) {

        // 从Token获取当前用户ID（发送者ID）
        String token = request.getHeader("token");
        Claims claims = JwtUtil.parseToken(token);
        Long senderId = Long.parseLong(claims.getSubject());

        Long receiverId = Long.parseLong(data.get("receiverId").toString());
        Long goodsId = Long.parseLong(data.get("goodsId").toString());
        String content = data.get("content").toString();

        boolean success = chatService.sendMessage(senderId, receiverId, goodsId, content);
        return success ? Result.success("发送成功") : Result.error("发送失败");
    }

    /**
     * 获取聊天列表
     * GET /chat/list
     */
    @GetMapping("/list")
    public Result<?> getChatList(HttpServletRequest request) {
        String token = request.getHeader("token");
        Claims claims = JwtUtil.parseToken(token);
        Long userId = Long.parseLong(claims.getSubject());

        List<ChatSession> chatList = chatService.getChatList(userId);
        return Result.success(chatList);
    }

    /**
     * 获取未读消息数量
     * GET /chat/unread
     */
    @GetMapping("/unread")
    public Result<?> getUnreadCount(HttpServletRequest request) {
        String token = request.getHeader("token");
        Claims claims = JwtUtil.parseToken(token);
        Long userId = Long.parseLong(claims.getSubject());

        Integer count = chatService.getUnreadCount(userId);
        return Result.success(count);
    }

    /**
     * 标记消息已读
     * POST /chat/read/{targetId}
     */
    @PostMapping("/read/{targetId}")
    public Result<?> markAsRead(
            @PathVariable("targetId") Long targetId,
            HttpServletRequest request) {

        String token = request.getHeader("token");
        Claims claims = JwtUtil.parseToken(token);

        Long userId =
                Long.parseLong(
                        claims.getSubject());

        boolean success =
                chatService.markAsRead(
                        userId,
                        targetId
                );

        return success
                ? Result.success("标记成功")
                : Result.error("标记失败");
    }
}