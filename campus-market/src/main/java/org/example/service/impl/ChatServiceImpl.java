package org.example.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import org.example.entity.ChatMessage;
import org.example.entity.ChatSession;
import org.example.entity.User;
import org.example.mapper.ChatMessageMapper;
import org.example.mapper.ChatSessionMapper;
import org.example.service.ChatService;
import org.example.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 聊天服务实现类
 */
@Service
public class ChatServiceImpl implements ChatService {

    @Autowired
    private ChatMessageMapper chatMessageMapper;

    @Autowired
    private ChatSessionMapper chatSessionMapper;

    @Autowired
    private UserService userService;

    /**
     * 获取聊天历史记录
     */
    @Override
    public List<ChatMessage> getChatHistory(Long senderId, Long receiverId, Long goodsId) {
        return chatMessageMapper.selectChatHistory(senderId, receiverId, goodsId);
    }

    /**
     * 发送消息
     */
    @Override
    @Transactional
    public boolean sendMessage(Long senderId, Long receiverId, Long goodsId, String content) {
        // 创建消息
        ChatMessage message = new ChatMessage();
        message.setSenderId(senderId);
        message.setReceiverId(receiverId);
        message.setGoodsId(goodsId);
        message.setContent(content);
        message.setIsRead(false);
        message.setCreateTime(LocalDateTime.now());
        message.setUpdateTime(LocalDateTime.now());

        int result = chatMessageMapper.insert(message);
        if (result <= 0) {
            return false;
        }

        // 更新或创建发送者的会话
        updateOrCreateSession(senderId, receiverId, goodsId, content);

        // 更新或创建接收者的会话（增加未读计数）
        updateOrCreateSessionWithUnread(receiverId, senderId, goodsId, content);

        return true;
    }

    /**
     * 更新或创建会话
     */
    private void updateOrCreateSession(Long userId, Long targetId, Long goodsId, String content) {
        ChatSession session = chatSessionMapper.selectByUserIdAndTargetId(userId, targetId);

        if (session != null) {
            // 更新现有会话
            session.setLastMessage(content);
            session.setLastTime(LocalDateTime.now());
            session.setUpdateTime(LocalDateTime.now());
            chatSessionMapper.updateById(session);
        } else {
            // 创建新会话
            ChatSession newSession = new ChatSession();
            newSession.setUserId(userId);
            newSession.setUsername(getUsername(targetId));
            newSession.setTargetId(targetId);
            newSession.setGoodsId(goodsId);
            newSession.setLastMessage(content);
            newSession.setLastTime(LocalDateTime.now());
            newSession.setUnreadCount(0);
            newSession.setCreateTime(LocalDateTime.now());
            newSession.setUpdateTime(LocalDateTime.now());
            chatSessionMapper.insert(newSession);
        }
    }

    /**
     * 更新或创建会话（增加未读计数）
     */
    private void updateOrCreateSessionWithUnread(Long userId, Long targetId, Long goodsId, String content) {
        ChatSession session = chatSessionMapper.selectByUserIdAndTargetId(userId, targetId);

        if (session != null) {
            // 更新现有会话，增加未读计数
            session.setLastMessage(content);
            session.setLastTime(LocalDateTime.now());
            session.setUnreadCount(session.getUnreadCount() + 1);
            session.setUpdateTime(LocalDateTime.now());
            chatSessionMapper.updateById(session);
        } else {
            // 创建新会话，未读计数为1
            ChatSession newSession = new ChatSession();
            newSession.setUserId(userId);
            newSession.setUsername(getUsername(targetId));
            newSession.setTargetId(targetId);
            newSession.setGoodsId(goodsId);
            newSession.setLastMessage(content);
            newSession.setLastTime(LocalDateTime.now());
            newSession.setUnreadCount(1);
            newSession.setCreateTime(LocalDateTime.now());
            newSession.setUpdateTime(LocalDateTime.now());
            chatSessionMapper.insert(newSession);
        }
    }

    /**
     * 根据用户ID获取用户名
     */
    private String getUsername(Long userId) {
        User user = userService.getUserById(userId);
        return user != null ? user.getUsername() : null;
    }

    /**
     * 获取聊天会话列表
     */
    @Override
    public List<ChatSession> getChatList(Long userId) {
        return chatSessionMapper.selectByUserId(userId);
    }

    /**
     * 获取未读消息数量
     */
    @Override
    public Integer getUnreadCount(Long userId) {
        return chatSessionMapper.selectUnreadCountByUserId(userId);
    }

    /**
     * 标记消息已读
     */
    @Override
    @Transactional
    public boolean markAsRead(Long userId, Long targetId) {
        // 当前聊天窗口的消息已读
        chatMessageMapper.markAsRead(
                userId,
                targetId
        );

        ChatSession session =
                chatSessionMapper
                        .selectByUserIdAndTargetId(
                                userId,
                                targetId
                        );

        if (session != null) {

            session.setUnreadCount(0);

            chatSessionMapper.updateById(session);
        }

        return true;
    }
}