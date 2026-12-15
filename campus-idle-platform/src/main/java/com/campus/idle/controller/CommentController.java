package com.campus.idle.controller;

import com.campus.idle.entity.GoodsComment;
import com.campus.idle.service.CommentService;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/comment")
@CrossOrigin
public class CommentController {
    @Resource
    private CommentService commentService;

    @GetMapping("/list")
    public Map<String,Object> list(){
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("data",commentService.list());
        return res;
    }

    @PostMapping("/add")
    public Map<String,Object> add(@RequestBody GoodsComment comment){
        commentService.add(comment);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","留言成功");
        return res;
    }

    @DeleteMapping("/delete/{id}")
    public Map<String,Object> delete(@PathVariable Long id){
        commentService.delete(id);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","删除留言");
        return res;
    }
}