package com.campus.idle.controller;

import com.campus.idle.entity.BuyNeed;
import com.campus.idle.service.BuyNeedService;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/buyneed")
@CrossOrigin
public class BuyNeedController {
    @Resource
    private BuyNeedService buyNeedService;

    @GetMapping("/list")
    public Map<String,Object> list(){
        List<BuyNeed> list = buyNeedService.list();
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("data",list);
        return res;
    }

    @PostMapping("/add")
    public Map<String,Object> add(@RequestBody BuyNeed buyNeed){
        buyNeedService.save(buyNeed);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","求购发布成功，等待审核");
        return res;
    }

    @PostMapping("/update")
    public Map<String,Object> update(@RequestBody BuyNeed buyNeed){
        buyNeedService.update(buyNeed);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","修改成功");
        return res;
    }

    @DeleteMapping("/delete/{id}")
    public Map<String,Object> delete(@PathVariable Long id){
        buyNeedService.delete(id);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","删除成功");
        return res;
    }
}