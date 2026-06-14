package org.example.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.example.entity.Favorite;

@Mapper
public interface FavoriteMapper extends BaseMapper<Favorite> {

    @Select("SELECT COUNT(DISTINCT user_id) FROM favorite WHERE goods_id = #{goodsId}")
    int countFavoritesByGoodsId(@Param("goodsId") Long goodsId);
}
