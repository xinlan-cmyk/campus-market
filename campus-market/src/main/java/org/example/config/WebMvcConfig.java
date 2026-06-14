package org.example.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new JwtInterceptor())
                // 拦截所有请求
                .addPathPatterns("/**")
                // 公共接口，无需登录
                .excludePathPatterns(
                        // 用户相关
                        "/user/login",
                        "/user/register",

                        // 商品相关 - 公共浏览
                        "/goods/list",           // 商品列表
                        "/goods/detail/**",      // 商品详情
                        "/goods/category/**",    // 分类商品
                        "/goods/search",         // 搜索商品

                        // 分类和轮播
                        "/category/list",
                        "/banner/list",

                        // 文件上传下载
                        "/upload/**",

                        // 查看评论
                        "/comment/list/**"
                );
    }

    @Override
    public void addResourceHandlers(
            ResourceHandlerRegistry registry) {

        registry.addResourceHandler("/upload/**")
                .addResourceLocations(
                        "file:D:/upload/");
    }
}