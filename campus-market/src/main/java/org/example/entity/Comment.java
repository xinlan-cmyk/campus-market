package org.example.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class Comment {
    private Long id;

    private Long goodsId;   // 商品ID

    private Long userId;    // 用户ID

    private String username;

    private String content; // 评论内容

    private LocalDateTime createTime;
}
