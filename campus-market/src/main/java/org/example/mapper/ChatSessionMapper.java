package org.example.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.example.entity.ChatSession;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 聊天会话Mapper
 */
@Mapper
public interface ChatSessionMapper extends BaseMapper<ChatSession> {

    /**
     * 根据用户ID获取会话列表
     */
    List<ChatSession> selectByUserId(@Param("userId") Long userId);

    /**
     * 根据用户ID和目标用户ID获取会话
     */
    ChatSession selectByUserIdAndTargetId(@Param("userId") Long userId, @Param("targetId") Long targetId);

    /**
     * 根据用户ID获取未读消息总数
     */
    Integer selectUnreadCountByUserId(@Param("userId") Long userId);
}