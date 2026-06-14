package org.example.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import org.example.entity.Favorite;
import org.example.mapper.FavoriteMapper;
import org.example.service.FavoriteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FavoriteServiceImpl implements FavoriteService {
    @Autowired
    private FavoriteMapper favoriteMapper;

    @Override
    public boolean addFavorite(Long userId, Long goodsId) {
        // 先检查是否已收藏
        if (isFavorite(userId, goodsId)) {
            return false;
        }

        Favorite favorite = new Favorite();
        favorite.setUserId(userId);
        favorite.setGoodsId(goodsId);
        favorite.setCreateTime(LocalDateTime.now());

        return favoriteMapper.insert(favorite) > 0;
    }

    @Override
    public boolean removeFavorite(Long userId, Long goodsId) {
        QueryWrapper<Favorite> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId)
                .eq("goods_id", goodsId);

        return favoriteMapper.delete(wrapper) > 0;
    }

    @Override
    public List<Favorite> getFavorites(Long userId) {
        QueryWrapper<Favorite> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId);
        return favoriteMapper.selectList(wrapper);
    }

    @Override
    public boolean isFavorite(Long userId, Long goodsId) {
        QueryWrapper<Favorite> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId)
                .eq("goods_id", goodsId);
        return favoriteMapper.selectOne(wrapper) != null;
    }

    @Override
    public int getFavoriteCount(Long goodsId) {
        return favoriteMapper.countFavoritesByGoodsId(goodsId);
    }
}
