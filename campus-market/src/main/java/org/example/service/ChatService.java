package org.example.service;

import org.example.entity.ChatMessage;
import org.example.entity.ChatSession;

import java.util.List;

public interface ChatService {
    List<ChatMessage> getChatHistory(Long senderId, Long receiverId, Long goodsId);

    boolean sendMessage(Long senderId, Long receiverId, Long goodsId, String content);


    List<ChatSession> getChatList(Long userId);

    Integer getUnreadCount(Long userId);

    boolean markAsRead(Long userId, Long targetId);

}
