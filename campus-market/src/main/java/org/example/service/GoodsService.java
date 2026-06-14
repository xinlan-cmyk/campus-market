package org.example.service;

import org.example.entity.Goods;

import java.util.List;

public interface GoodsService {
    boolean addGoods(Goods goods);

    List<Goods> list();

    Goods detail(Long id);

    boolean delete(Long id);

    boolean updateGoods(Goods goods);

    List<Goods> listByCategory(String category);

    List<Goods> listByUserId(Long userId);

    List<Goods> search(String keyword);
}
