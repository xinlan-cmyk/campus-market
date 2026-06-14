package org.example.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.example.entity.ChatMessage;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

import java.util.List;

/**
 * 聊天消息Mapper
 */
@Mapper
public interface ChatMessageMapper extends BaseMapper<ChatMessage> {

    /**
     * 根据发送者和接收者获取聊天历史
     */
    List<ChatMessage> selectChatHistory(
            @Param("senderId") Long senderId,
            @Param("receiverId") Long receiverId,
            @Param("goodsId") Long goodsId
    );

    /**
     * 将当前会话消息标记已读
     */
    int markAsRead(
            @Param("receiverId") Long receiverId,
            @Param("senderId") Long senderId
    );

    /**
     * 根据接收者ID统计未读消息数量
     */
    Integer countUnreadByReceiverId(@Param("receiverId") Long receiverId);

    /**
     * 根据会话双方获取未读消息数量
     */
    Integer countUnreadBySenderAndReceiver(
            @Param("senderId") Long senderId,
            @Param("receiverId") Long receiverId
    );
}