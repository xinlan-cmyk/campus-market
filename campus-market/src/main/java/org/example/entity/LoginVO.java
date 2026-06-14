package org.example.entity;

import lombok.Data;

@Data
public class LoginVO {

    private Long id;

    private String username;

    private String nickname;

    private String token;
}