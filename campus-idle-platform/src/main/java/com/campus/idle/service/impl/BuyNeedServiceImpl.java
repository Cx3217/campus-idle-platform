package com.campus.idle.service.impl;

import com.campus.idle.entity.BuyNeed;
import com.campus.idle.service.BuyNeedService;
import com.campus.idle.util.JsonFileUtil;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class BuyNeedServiceImpl implements BuyNeedService {

    @Resource
    private JsonFileUtil jsonFileUtil;

    private static final String FILE_NAME = "buyneed.json";

    @Override
    public List<BuyNeed> list() {
        try {
            return jsonFileUtil.readFile(FILE_NAME, BuyNeed.class, true);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public BuyNeed getById(Long id) {
        List<BuyNeed> list = list();
        if (list == null) {
            return null;
        }
        Optional<BuyNeed> opt = list.stream()
                .filter(item -> id.equals(item.getId()))
                .findFirst();
        return opt.orElse(null);
    }

    @Override
    public void save(BuyNeed buyNeed) {
        List<BuyNeed> list = list();
        if (list == null) {
            list = new java.util.ArrayList<>();
        }
        buyNeed.setId(Long.valueOf(jsonFileUtil.nextId()));
        list.add(buyNeed);
        jsonFileUtil.writeFile(FILE_NAME, list);
    }

    @Override
    public void update(BuyNeed buyNeed) {
        List<BuyNeed> list = list();
        if (list == null) {
            return;
        }
        for (int i = 0; i < list.size(); i++) {
            BuyNeed old = list.get(i);
            if (buyNeed.getId().equals(old.getId())) {
                list.set(i, buyNeed);
                break;
            }
        }
        jsonFileUtil.writeFile(FILE_NAME, list);
    }

    @Override
    public void delete(Long id) {
        List<BuyNeed> list = list();
        if (list == null) {
            return;
        }
        List<BuyNeed> newList = list.stream()
                .filter(item -> !id.equals(item.getId()))
                .collect(Collectors.toList());
        jsonFileUtil.writeFile(FILE_NAME, newList);
    }
}