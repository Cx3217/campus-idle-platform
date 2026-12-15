package com.campus.idle.service;

import com.campus.idle.entity.Collect;
import java.util.List;

public interface CollectService {
    List<Collect> list();
    void add(Collect collect);
    void delete(Long id);
    Collect getByUserAndGoods(Long userId, Long goodsId);
}