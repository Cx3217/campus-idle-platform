package com.campus.idle.controller;

import com.campus.idle.entity.User;
import com.campus.idle.service.UserService;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;
import javax.servlet.http.HttpSession;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
@CrossOrigin
public class UserController {
    @Resource
    private UserService userService;

    @PostMapping("/login")
    public Map<String,Object> login(@RequestBody User user, HttpSession session){
        Map<String,Object> res = new HashMap<>();
        User loginUser = userService.login(user.getUsername(),user.getPassword());
        if(loginUser == null){
            res.put("code",500);
            res.put("msg","账号密码错误");
            return res;
        }
        session.setAttribute("loginUser",loginUser);
        res.put("code",200);
        res.put("data",loginUser);
        return res;
    }

    @PostMapping("/register")
    public Map<String,Object> register(@RequestBody User user){
        Map<String,Object> res = new HashMap<>();
        boolean ok = userService.register(user);
        if(ok){
            res.put("code",200);
            res.put("msg","注册成功");
        }else{
            res.put("code",500);
            res.put("msg","学号已存在");
        }
        return res;
    }

    @PostMapping("/update")
    public Map<String,Object> update(@RequestBody User user){
        userService.update(user);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","修改成功");
        return res;
    }

    @GetMapping("/get/{id}")
    public Map<String,Object> getById(@PathVariable Long id){
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("data",userService.getById(id));
        return res;
    }
}