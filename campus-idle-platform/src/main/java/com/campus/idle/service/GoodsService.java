package com.campus.idle.service;

import com.campus.idle.entity.Goods;
import java.util.List;

public interface GoodsService {
    List<Goods> list();
    Goods getById(Long id);
    void save(Goods goods);
    void update(Goods goods);
    void delete(Long id);
}