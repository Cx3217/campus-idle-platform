package com.campus.idle.service;

import com.campus.idle.entity.BuyNeed;
import java.util.List;

public interface BuyNeedService {
    List<BuyNeed> list();
    BuyNeed getById(Long id);
    void save(BuyNeed buyNeed);
    void update(BuyNeed buyNeed);
    void delete(Long id);
}