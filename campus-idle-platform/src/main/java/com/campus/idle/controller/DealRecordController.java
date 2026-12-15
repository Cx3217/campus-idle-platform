package com.campus.idle.controller;

import com.campus.idle.entity.DealRecord;
import com.campus.idle.entity.Goods;
import com.campus.idle.service.DealRecordService;
import com.campus.idle.service.GoodsService;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/deal")
@CrossOrigin
public class DealRecordController {
    @Resource
    private DealRecordService dealRecordService;
    @Resource
    private GoodsService goodsService;

    @GetMapping("/list")
    public Map<String,Object> list(){
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("data",dealRecordService.list());
        return res;
    }

    @PostMapping("/add")
    public Map<String,Object> add(@RequestBody DealRecord record){
        dealRecordService.add(record);
        //商品标记已成交
        Goods goods = goodsService.getById(record.getGoodsId());
        goods.setStatus(3);
        goodsService.update(goods);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","创建成交记录成功");
        return res;
    }
}