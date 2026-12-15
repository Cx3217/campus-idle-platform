package com.campus.idle.service.impl;

import com.campus.idle.entity.DealRecord;
import com.campus.idle.service.DealRecordService;
import com.campus.idle.util.JsonFileUtil;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DealRecordServiceImpl implements DealRecordService {

    @Resource
    private JsonFileUtil jsonFileUtil;

    private static final String FILE = "deal.json";

    @Override
    public List<DealRecord> list() {
        try {
            return jsonFileUtil.readFile(FILE, DealRecord.class, true);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public void add(DealRecord dealRecord) {
        try {
            List<DealRecord> list = list();
            dealRecord.setId(Long.valueOf(jsonFileUtil.nextId()));
            list.add(dealRecord);
            jsonFileUtil.writeFile(FILE, list);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public List<DealRecord> getByGoodsId(Long goodsId) {
        List<DealRecord> all = list();
        if (all == null) {
            return null;
        }
        return all.stream()
                .filter(item -> goodsId.equals(item.getGoodsId()))
                .collect(Collectors.toList());
    }

    // 新增delete方法，解决当前报错
    @Override
    public void delete(Long id) {
        List<DealRecord> list = list();
        if(list == null){
            return;
        }
        List<DealRecord> newList = list.stream()
                .filter(item -> !id.equals(item.getId()))
                .collect(Collectors.toList());
        jsonFileUtil.writeFile(FILE, newList);
    }
}