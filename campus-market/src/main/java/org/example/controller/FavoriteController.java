package org.example.controller;

import org.example.service.FavoriteService;
import org.example.utils.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/favorite")
public class FavoriteController {
    @Autowired
    private FavoriteService favoriteService;

    @PostMapping("/add")
    public Result<?> addFavorite(@RequestParam Long userId, @RequestParam Long goodsId) {
        boolean success = favoriteService.addFavorite(userId, goodsId);
        return success ? Result.success("收藏成功") : Result.error("收藏失败或已收藏");
    }

    @DeleteMapping("/remove")
    public Result<?> removeFavorite(@RequestParam Long userId, @RequestParam Long goodsId) {
        boolean success = favoriteService.removeFavorite(userId, goodsId);
        return success ? Result.success("取消收藏成功") : Result.error("取消收藏失败");
    }

    @GetMapping("/list/{userId}")
    public Result<?> getFavorites(@PathVariable Long userId) {
        return Result.success(favoriteService.getFavorites(userId));
    }

    @GetMapping("/check")
    public Result<?> checkFavorite(@RequestParam Long userId, @RequestParam Long goodsId) {
        boolean isFavorite = favoriteService.isFavorite(userId, goodsId);
        return Result.success(isFavorite);
    }

    @GetMapping("/count/{goodsId}")
    public Result<?> getFavoriteCount(@PathVariable Long goodsId) {
        int count = favoriteService.getFavoriteCount(goodsId);
        return Result.success(count);
    }
}
