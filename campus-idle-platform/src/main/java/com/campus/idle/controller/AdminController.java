package com.campus.idle.controller;

import com.campus.idle.entity.ForbidWord;
import com.campus.idle.entity.Goods;
import com.campus.idle.entity.User;
import com.campus.idle.service.ForbidWordService;
import com.campus.idle.service.GoodsService;
import com.campus.idle.service.UserService;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@CrossOrigin
public class AdminController {
    @Resource
    private GoodsService goodsService;
    @Resource
    private UserService userService;
    @Resource
    private ForbidWordService forbidWordService;

    @PostMapping("/audit")
    public Map<String,Object> audit(@RequestBody Goods goods){
        goodsService.update(goods);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","审核操作完成");
        return res;
    }

    @PostMapping("/banUser")
    public Map<String,Object> banUser(@RequestBody User user){
        userService.update(user);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","用户状态已修改");
        return res;
    }

    @GetMapping("/forbid/list")
    public Map<String,Object> forbidList(){
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("data",forbidWordService.list());
        return res;
    }

    @PostMapping("/forbid/add")
    public Map<String,Object> forbidAdd(@RequestBody ForbidWord forbidWord){
        forbidWordService.add(forbidWord);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","添加违禁词");
        return res;
    }

    @DeleteMapping("/forbid/delete/{id}")
    public Map<String,Object> forbidDel(@PathVariable Long id){
        forbidWordService.delete(id);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","删除违禁词");
        return res;
    }
}