package org.example.controller;

import org.example.entity.Goods;
import org.example.service.GoodsService;
import org.example.utils.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/goods")
public class GoodsController {
    @Autowired
    private GoodsService goodsService;

    @PostMapping("/add")
    public Result<?> addGoods(@RequestBody Goods goods) {
        boolean success = goodsService.addGoods(goods);
        return success ? Result.success("发布成功") : Result.error("发布失败");
    }

    @GetMapping("/list")
    public Result<?> listGoods() {
        List<Goods> goodsList = goodsService.list();
        return Result.success(goodsList);
    }

    @GetMapping("/detail/{id}")
    public Result<?> getGoodsDetail(@PathVariable Long id) {
        Goods goods = goodsService.detail(id);
        if (goods == null) {
            return Result.error("商品不存在");
        }
        return Result.success(goods);
    }

    @DeleteMapping("/delete/{id}")
    public Result<?> deleteGoods(@PathVariable Long id) {
        boolean success = goodsService.delete(id);
        return success ? Result.success("删除成功") : Result.error("删除失败");
    }

    @PutMapping("/update")
    public Result<?> updateGoods(@RequestBody Goods goods) {
        boolean success = goodsService.updateGoods(goods);
        return success ? Result.success("更新成功") : Result.error("更新失败");
    }

    @GetMapping("/category/{categoryId}")
    public Result<?> listByCategory(@PathVariable String categoryId) {
        List<Goods> goodsList = goodsService.listByCategory(categoryId);
        return Result.success(goodsList);
    }

    @GetMapping("/user/{userId}")
    public Result<?> listByUserId(@PathVariable Long userId) {
        List<Goods> goodsList = goodsService.listByUserId(userId);
        return Result.success(goodsList);
    }

    @GetMapping("/search")
    public Result<?> searchGoods(@RequestParam String keyword) {
        List<Goods> goodsList = goodsService.search(keyword);
        return Result.success(goodsList);
    }
}