package org.example.config;


import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.example.utils.JwtUtil;
import org.springframework.web.servlet.HandlerInterceptor;

public class JwtInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler) {

        String token =
                request.getHeader("token");

        if(token == null){
            throw new RuntimeException("未登录");
        }

        JwtUtil.parseToken(token);

        return true;
    }
}
