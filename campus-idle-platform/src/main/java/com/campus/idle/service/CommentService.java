package com.campus.idle.service;

import com.campus.idle.entity.GoodsComment;
import java.util.List;

public interface CommentService {
    List<GoodsComment> list();
    void add(GoodsComment goodsComment);
    void delete(Long id);
    List<GoodsComment> getByGoodsId(Long goodsId);
}