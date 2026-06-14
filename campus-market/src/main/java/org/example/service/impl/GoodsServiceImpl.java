package org.example.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import org.example.entity.Goods;
import org.example.mapper.GoodsMapper;
import org.example.service.GoodsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GoodsServiceImpl implements GoodsService {
    @Autowired
    private GoodsMapper goodsMapper;

    @Override
    public boolean addGoods(Goods goods) {
        return goodsMapper.insert(goods) > 0;
    }

    @Override
    public List<Goods> list() {
        return goodsMapper.listGoods();
    }

    @Override
    public Goods detail(Long id) {
        return goodsMapper.selectById(id);
    }

    @Override
    public boolean delete(Long id) {
        return goodsMapper.deleteById(id) > 0;
    }

    @Override
    public boolean updateGoods(Goods goods) {
        return goodsMapper.updateById(goods) > 0;
    }

    @Override
    public List<Goods> listByCategory(String categoryId) {
        QueryWrapper<Goods> wrapper = new QueryWrapper<>();
        wrapper.eq("category_id", categoryId);
        return goodsMapper.selectList(wrapper);
    }

    @Override
    public List<Goods> listByUserId(Long userId) {
        QueryWrapper<Goods> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId);
        return goodsMapper.selectList(wrapper);
    }

    @Override
    public List<Goods> search(String keyword) {
        QueryWrapper<Goods> wrapper = new QueryWrapper<>();
        wrapper.like("title", keyword).or().like("description", keyword);
        return goodsMapper.selectList(wrapper);
    }

}
