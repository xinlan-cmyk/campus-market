package org.example.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 聊天会话实体
 */
@Data
@TableName("chat_session")
public class ChatSession {

    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 用户ID（当前登录用户）
     */
    private Long userId;

    /**
     * 用户ID（对方用户名）
     */
    private String username;

    /**
     * 对方用户ID（卖家或买家）
     */
    private Long targetId;

    /**
     * 商品ID
     */
    private Long goodsId;

    /**
     * 最后一条消息
     */
    private String lastMessage;

    /**
     * 最后消息时间
     */
    private LocalDateTime lastTime;

    /**
     * 未读消息数量
     */
    private Integer unreadCount;

    /**
     * 创建时间
     */
    private LocalDateTime createTime;

    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
