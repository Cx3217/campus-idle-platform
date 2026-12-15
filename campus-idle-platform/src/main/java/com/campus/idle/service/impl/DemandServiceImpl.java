package com.campus.idle.service.impl;

import com.campus.idle.entity.Demand;
import com.campus.idle.service.DemandService;
import com.campus.idle.util.JsonFileUtil;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class DemandServiceImpl implements DemandService {

    @Resource
    private JsonFileUtil jsonFileUtil;

    private static final String FILE = "demand.json";

    @Override
    public List<Demand> list() {
        try {
            return jsonFileUtil.readFile(FILE, Demand.class, true);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public Demand getById(Long id) {
        List<Demand> list = list();
        if (list == null) {
            return null;
        }
        Optional<Demand> opt = list.stream()
                .filter(item -> id.equals(item.getId()))
                .findFirst();
        return opt.orElse(null);
    }

    @Override
    public void add(Demand demand) {
        List<Demand> list = list();
        if (list == null) {
            list = new java.util.ArrayList<>();
        }
        demand.setId(Long.valueOf(jsonFileUtil.nextId()));
        list.add(demand);
        jsonFileUtil.writeFile(FILE, list);
    }

    @Override
    public void update(Demand demand) {
        List<Demand> list = list();
        if (list == null) {
            return;
        }
        for (int i = 0; i < list.size(); i++) {
            Demand old = list.get(i);
            if (demand.getId().equals(old.getId())) {
                list.set(i, demand);
                break;
            }
        }
        jsonFileUtil.writeFile(FILE, list);
    }

    @Override
    public void delete(Long id) {
        List<Demand> list = list();
        if (list == null) {
            return;
        }
        List<Demand> newList = list.stream()
                .filter(item -> !id.equals(item.getId()))
                .collect(Collectors.toList());
        jsonFileUtil.writeFile(FILE, newList);
    }
}