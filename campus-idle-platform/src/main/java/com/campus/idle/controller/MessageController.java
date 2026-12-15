package com.campus.idle.controller;

import com.campus.idle.entity.Message;
import com.campus.idle.service.MessageService;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/message")
@CrossOrigin
public class MessageController {
    @Resource
    private MessageService messageService;

    @GetMapping("/list")
    public Map<String,Object> list(){
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("data",messageService.list());
        return res;
    }

    @PostMapping("/add")
    public Map<String,Object> add(@RequestBody Message message){
        message.setIsRead(0);
        messageService.add(message);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","发送成功");
        return res;
    }

    @PostMapping("/update")
    public Map<String,Object> update(@RequestBody Message message){
        messageService.update(message);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","已标记已读");
        return res;
    }
}