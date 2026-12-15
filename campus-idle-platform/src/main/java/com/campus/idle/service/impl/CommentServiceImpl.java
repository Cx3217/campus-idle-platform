package com.campus.idle.service.impl;

import com.campus.idle.entity.GoodsComment;
import com.campus.idle.service.CommentService;
import com.campus.idle.util.JsonFileUtil;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CommentServiceImpl implements CommentService {

    @Resource
    private JsonFileUtil jsonFileUtil;

    private static final String FILE = "comment.json";

    @Override
    public List<GoodsComment> list() {
        try {
            return jsonFileUtil.readFile(FILE, GoodsComment.class, true);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public void add(GoodsComment goodsComment) {
        List<GoodsComment> list = list();
        if (list == null) {
            list = new java.util.ArrayList<>();
        }
        goodsComment.setId(Long.valueOf(jsonFileUtil.nextId()));
        list.add(goodsComment);
        jsonFileUtil.writeFile(FILE, list);
    }

    @Override
    public void delete(Long id) {
        List<GoodsComment> list = list();
        if (list == null) {
            return;
        }
        List<GoodsComment> newList = list.stream()
                .filter(item -> !id.equals(item.getId()))
                .collect(Collectors.toList());
        jsonFileUtil.writeFile(FILE, newList);
    }

    @Override
    public List<GoodsComment> getByGoodsId(Long goodsId) {
        List<GoodsComment> list = list();
        if (list == null) {
            return null;
        }
        return list.stream()
                .filter(item -> goodsId.equals(item.getGoodsId()))
                .collect(Collectors.toList());
    }
}