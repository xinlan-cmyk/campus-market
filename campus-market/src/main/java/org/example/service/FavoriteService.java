package org.example.service;

import org.example.entity.Favorite;

import java.util.List;

public interface FavoriteService {
    boolean addFavorite(Long userId, Long goodsId);

    boolean removeFavorite(Long userId, Long goodsId);

    List<Favorite> getFavorites(Long userId);

    boolean isFavorite(Long userId, Long goodsId);

    int getFavoriteCount(Long goodsId);
}
