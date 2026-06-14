package org.example.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.example.entity.Banner;
import org.example.mapper.BannerMapper;
import org.example.service.BannerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BannerServiceImpl implements BannerService {
    @Autowired
    private BannerMapper bannerMapper;
    @Override
    public List<Banner> list() {

        QueryWrapper<Banner> wrapper =
                new QueryWrapper<>();

        wrapper.eq("status",1)
                .orderByAsc("id");

        return bannerMapper.selectList(wrapper);
    }
}
