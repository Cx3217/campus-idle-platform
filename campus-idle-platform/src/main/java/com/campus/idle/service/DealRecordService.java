package com.campus.idle.service;

import com.campus.idle.entity.DealRecord;
import java.util.List;

public interface DealRecordService {
    List<DealRecord> list();
    void add(DealRecord dealRecord);
    void delete(Long id);
    List<DealRecord> getByGoodsId(Long goodsId);
}