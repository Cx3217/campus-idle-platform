package com.campus.idle.service.impl;

import com.alibaba.fastjson2.JSON;
import com.campus.idle.entity.ForbidWord;
import com.campus.idle.service.ForbidWordService;
import com.campus.idle.util.JsonFileUtil;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ForbidWordServiceImpl implements ForbidWordService {

    @Resource
    private JsonFileUtil jsonFileUtil;

    private static final String FILE = "forbid_word.json";

    @Override
    public List<ForbidWord> list() {
        try {
            // readFile(Object.class) 读出的是 List<JSONObject>，必须二次转换成实体，
            // 否则删除时会 ClassCastException
            Object obj = jsonFileUtil.readFile(FILE, Object.class);
            if (obj instanceof List<?>) {
                return JSON.parseArray(JSON.toJSONString(obj), ForbidWord.class);
            }
            return new ArrayList<>();
        } catch (Exception e) {
            e.printStackTrace();
            return new ArrayList<>();
        }
    }

    @Override
    public void add(ForbidWord forbidWord) {
        try {
            List<ForbidWord> list = list();
            Integer id = jsonFileUtil.nextId();
            forbidWord.setId(Long.valueOf(id));
            list.add(forbidWord);
            jsonFileUtil.writeFile(FILE, list);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void delete(Long id) {
        List<ForbidWord> list = list();
        List<ForbidWord> newList = list.stream()
                .filter(item -> !id.equals(item.getId()))
                .collect(Collectors.toList());
        jsonFileUtil.writeFile(FILE, newList);
    }
}
