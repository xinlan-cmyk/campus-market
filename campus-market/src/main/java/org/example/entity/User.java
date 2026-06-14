package org.example.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class User {
    private Long id;

    private String username;  //用户名

    private String password;   //密码

    private String nickname;   //昵称

    private String avatar;    //头像


    private String Udescription; //个人简述

    private LocalDateTime createTime;
}
