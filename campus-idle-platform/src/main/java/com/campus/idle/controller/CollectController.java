package com.campus.idle.controller;

import com.campus.idle.entity.Collect;
import com.campus.idle.service.CollectService;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/collect")
@CrossOrigin
public class   CollectController {
    @Resource
    private CollectService collectService;

    @GetMapping("/list")
    public Map<String,Object> list(){
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("data",collectService.list());
        return res;
    }

    @PostMapping("/add")
    public Map<String,Object> add(@RequestBody Collect collect){
        collectService.add(collect);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","收藏成功");
        return res;
    }

    @DeleteMapping("/delete/{id}")
    public Map<String,Object> delete(@PathVariable Long id){
        collectService.delete(id);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","取消收藏");
        return res;
    }
}