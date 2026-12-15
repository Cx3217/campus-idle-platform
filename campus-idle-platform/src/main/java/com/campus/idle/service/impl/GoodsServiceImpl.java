package com.campus.idle.service.impl;

import com.campus.idle.entity.Goods;
import com.campus.idle.service.GoodsService;
import com.campus.idle.util.JsonFileUtil;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class GoodsServiceImpl implements GoodsService {

    @Resource
    private JsonFileUtil jsonFileUtil;

    private static final String FILE_NAME = "goods.json";

    @Override
    public List<Goods> list() {
        try {
            return jsonFileUtil.readFile(FILE_NAME, Goods.class, true);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public Goods getById(Long id) {
        List<Goods> list = list();
        if (list == null) {
            return null;
        }
        Optional<Goods> opt = list.stream()
                .filter(item -> id.equals(item.getId()))
                .findFirst();
        return opt.orElse(null);
    }

    @Override
    public void save(Goods goods) {
        List<Goods> list = list();
        if (list == null) {
            list = new java.util.ArrayList<>();
        }
        goods.setId(Long.valueOf(jsonFileUtil.nextId()));
        list.add(goods);
        jsonFileUtil.writeFile(FILE_NAME, list);
    }

    @Override
    public void update(Goods goods) {
        List<Goods> list = list();
        if (list == null) {
            return;
        }
        for (int i = 0; i < list.size(); i++) {
            Goods old = list.get(i);
            if (goods.getId().equals(old.getId())) {
                list.set(i, goods);
                break;
            }
        }
        jsonFileUtil.writeFile(FILE_NAME, list);
    }

    @Override
    public void delete(Long id) {
        List<Goods> list = list();
        if (list == null) {
            return;
        }
        List<Goods> newList = list.stream()
                .filter(item -> !id.equals(item.getId()))
                .collect(Collectors.toList());
        jsonFileUtil.writeFile(FILE_NAME, newList);
    }
}