package org.example.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class Goods {
    private Long id;

    private String title;   //标题

    private String description;   //描述

    private BigDecimal price;   //价钱

    private String categoryId;  //分类id

    private String image;     //图片

    private Long userId;   //用户ID

    private String username;  // 用户用户名

    private String nickname;  // 用户昵称

    private LocalDateTime createTime;

    @TableField(exist = false)
    private Integer commentCount;
}
