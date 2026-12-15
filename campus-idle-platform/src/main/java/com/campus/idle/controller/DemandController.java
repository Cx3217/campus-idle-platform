package com.campus.idle.controller;

import com.campus.idle.entity.Demand;
import com.campus.idle.service.DemandService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import javax.annotation.Resource;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/demand")
public class DemandController {
    @Resource
    private DemandService demandService;

    @GetMapping("/list")
    public Map<String, Object> demandList() {
        Map<String, Object> res = new HashMap<>();
        List<Demand> list = demandService.list();
        res.put("code", 200);
        res.put("data", list);
        res.put("msg", "查询成功");
        return res;
    }
}