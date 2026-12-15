package com.campus.idle.service.impl;

import com.campus.idle.entity.Collect;
import com.campus.idle.service.CollectService;
import com.campus.idle.util.JsonFileUtil;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CollectServiceImpl implements CollectService {

    @Resource
    private JsonFileUtil jsonFileUtil;

    private static final String FILE = "collect.json";

    @Override
    public List<Collect> list() {
        try {
            return jsonFileUtil.readFile(FILE, Collect.class, true);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public void add(Collect collect) {
        List<Collect> list = list();
        if (list == null) {
            list = new java.util.ArrayList<>();
        }
        collect.setId(Long.valueOf(jsonFileUtil.nextId()));
        list.add(collect);
        jsonFileUtil.writeFile(FILE, list);
    }

    @Override
    public void delete(Long id) {
        List<Collect> list = list();
        if (list == null) {
            return;
        }
        List<Collect> newList = list.stream()
                .filter(item -> !id.equals(item.getId()))
                .collect(Collectors.toList());
        jsonFileUtil.writeFile(FILE, newList);
    }

    @Override
    public Collect getByUserAndGoods(Long userId, Long goodsId) {
        List<Collect> list = list();
        if (list == null) {
            return null;
        }
        Optional<Collect> opt = list.stream()
                .filter(item -> item.getUserId().equals(userId) && item.getGoodsId().equals(goodsId))
                .findFirst();
        return opt.orElse(null);
    }
}